const express = require('express');
const router = express.Router();
const database = require('../config/database');

// Dialogflow CX Webhook endpoint
router.post('/dialogflow-webhook', async (req, res) => {
  try {
    const tag = req.body.fulfillmentInfo?.tag;
    const params = req.body.sessionInfo?.parameters || {};

    console.log('Webhook called with tag:', tag);
    console.log('Parameters:', params);

    // Handle different webhook tags
    switch (tag) {
      case 'findBuses':
        await handleFindBuses(req, res, params);
        break;
      
      case 'bookTicket':
        await handleBookTicket(req, res, params);
        break;
      
      default:
        res.json({
          fulfillment_response: {
            messages: [{ 
              text: { 
                text: ['I can help you find buses or book tickets. What would you like to do?'] 
              } 
            }]
          }
        });
    }
  } catch (error) {
    console.error('Webhook error:', error);
    res.json({
      fulfillment_response: {
        messages: [{ 
          text: { 
            text: ['Sorry, something went wrong. Please try again.'] 
          } 
        }]
      }
    });
  }
});

// Handler for finding buses
async function handleFindBuses(req, res, params) {
  const { departure_city, destination_city, travel_date } = params;

  if (!departure_city || !destination_city) {
    return res.json({
      fulfillment_response: {
        messages: [{ 
          text: { 
            text: ['Please provide both departure and destination cities.'] 
          } 
        }]
      }
    });
  }

  try {
    // Query to find bus schedules
    const query = `
      SELECT 
        s.id as schedule_id,
        s.departure_time, 
        s.arrival_time,
        s.available_seats, 
        r.base_price,
        r.origin,
        r.destination,
        b.bus_number,
        b.bus_type
      FROM schedules s
      JOIN routes r ON s.route_id = r.id
      JOIN buses b ON s.bus_id = b.id
      WHERE LOWER(r.origin) = LOWER($1) 
        AND LOWER(r.destination) = LOWER($2)
        AND s.available_seats > 0
      ORDER BY s.departure_time
      LIMIT 5
    `;

    const result = await database.query(query, [departure_city, destination_city]);

    let responseText = '';
    
    if (result.rows.length > 0) {
      responseText = `🚌 I found ${result.rows.length} available buses from ${departure_city} to ${destination_city}:\n\n`;
      
      result.rows.forEach((bus, index) => {
        const departTime = new Date(bus.departure_time).toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit'
        });
        const arriveTime = new Date(bus.arrival_time).toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit'
        });
        
        responseText += `${index + 1}. Bus ${bus.bus_number} (${bus.bus_type})\n`;
        responseText += `   🕐 Departs: ${departTime} → Arrives: ${arriveTime}\n`;
        responseText += `   💰 Price: LKR ${bus.base_price}\n`;
        responseText += `   💺 Available seats: ${bus.available_seats}\n\n`;
      });
      
      responseText += 'Would you like to book a ticket?';
    } else {
      responseText = `Sorry, no buses are currently available from ${departure_city} to ${destination_city}. Please try a different route or date.`;
    }

    res.json({
      fulfillment_response: {
        messages: [{ 
          text: { 
            text: [responseText] 
          } 
        }]
      },
      session_info: {
        parameters: {
          available_buses: result.rows.map(bus => ({
            schedule_id: bus.schedule_id,
            bus_number: bus.bus_number,
            departure_time: bus.departure_time,
            price: bus.base_price
          }))
        }
      }
    });

  } catch (err) {
    console.error('Database error:', err);
    res.json({
      fulfillment_response: {
        messages: [{ 
          text: { 
            text: ['Sorry, I encountered an error while searching for buses. Please try again.'] 
          } 
        }]
      }
    });
  }
}

// Handler for booking tickets
async function handleBookTicket(req, res, params) {
  const { schedule_id, passenger_name, passenger_phone, seat_count } = params;

  if (!schedule_id || !passenger_name || !seat_count) {
    return res.json({
      fulfillment_response: {
        messages: [{ 
          text: { 
            text: ['Please provide schedule ID, passenger name, and number of seats.'] 
          } 
        }]
      }
    });
  }

  try {
    // Check availability
    const checkQuery = 'SELECT available_seats FROM schedules WHERE id = $1';
    const checkResult = await database.query(checkQuery, [schedule_id]);

    if (checkResult.rows.length === 0) {
      return res.json({
        fulfillment_response: {
          messages: [{ 
            text: { 
              text: ['Sorry, that bus schedule was not found.'] 
            } 
          }]
        }
      });
    }

    const availableSeats = checkResult.rows[0].available_seats;

    if (availableSeats < seat_count) {
      return res.json({
        fulfillment_response: {
          messages: [{ 
            text: { 
              text: [`Sorry, only ${availableSeats} seats are available. Please choose fewer seats.`] 
            } 
          }]
        }
      });
    }

    // Create booking (simplified - you'll need to add user_id from authentication)
    const bookingQuery = `
      INSERT INTO bookings (schedule_id, seat_count, total_price, booking_status)
      VALUES ($1, $2, (SELECT base_price * $2 FROM routes r JOIN schedules s ON s.route_id = r.id WHERE s.id = $1), 'confirmed')
      RETURNING id, total_price
    `;
    
    const bookingResult = await database.query(bookingQuery, [schedule_id, seat_count]);

    // Update available seats
    const updateQuery = 'UPDATE schedules SET available_seats = available_seats - $1 WHERE id = $2';
    await database.query(updateQuery, [seat_count, schedule_id]);

    const booking = bookingResult.rows[0];

    res.json({
      fulfillment_response: {
        messages: [{ 
          text: { 
            text: [
              `✅ Booking confirmed!\n\n` +
              `Booking ID: ${booking.id}\n` +
              `Seats: ${seat_count}\n` +
              `Total Price: LKR ${booking.total_price}\n\n` +
              `Thank you for booking with us!`
            ] 
          } 
        }]
      }
    });

  } catch (err) {
    console.error('Booking error:', err);
    res.json({
      fulfillment_response: {
        messages: [{ 
          text: { 
            text: ['Sorry, I encountered an error while creating your booking. Please try again.'] 
          } 
        }]
      }
    });
  }
}

module.exports = router;