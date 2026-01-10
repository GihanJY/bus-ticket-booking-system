"use client";

import { use, useState } from "react";
import Link from "next/link";
import { Bus, Mail, Lock, User, ArrowRight } from "lucide-react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer"
import SearchForm from "../../components/SearchForm";
import AllRoutes from "../../components/AllRoutes";

export default function Register() {
  const [searchResults, setSearchResults] = useState(null);

  const handleSearch = (searchData) => {
    console.log("Searching for:", searchData);
    alert(
      `Searching buses from ${searchData.from} to ${searchData.to} on ${searchData.date}`
    );
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 pt-32 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SearchForm onSearch={handleSearch} />
        </div>

        <AllRoutes />
      </div>
      <Footer />
    </>
  );
}
