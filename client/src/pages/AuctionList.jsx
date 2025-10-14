import { useState } from "react";
import AuctionCard from "../components/AuctionCard";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getAuctions } from "../api/auction";
import LoadingScreen from "../components/LoadingScreen";
import { useEffect } from "react";

export const AuctionList = () => {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { data = [], isLoading } = useQuery({
    queryKey: ["allAuctions"],
    queryFn: getAuctions,
    staleTime: 30 * 1000,
  });

  // Invalidate cache on mount
  useEffect(() => {
    queryClient.invalidateQueries(["allAuctions"]);
  }, [queryClient]);

  // Get unique categories
  const categories = ["all", ...new Set(data.map((auction) => auction.itemCategory))];

  // Filter auctions by category and search query
  const filteredAuctions = data
    .filter((auction) => filter === "all" || auction.itemCategory === filter)
    .filter((auction) =>
      searchQuery
        ? [
            auction.itemName,
            auction.itemDescription,
            auction.itemCategory,
            auction.sellerName,
          ].some((field) =>
            field?.toLowerCase().includes(searchQuery.toLowerCase())
          )
        : true
    );

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Filters */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-semibold mb-4 text-gray-900">
              Filter by Category
            </h2>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setFilter(category)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    filter === category
                      ? "bg-yellow-600 text-white"
                      : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-100"
                  }`}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search auctions by name, description, or category"
              className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-600 text-sm w-64"
            />
          </div>
        </div>

        {/* Results */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            {filter === "all" ? "All Auctions" : `${filter} Auctions`}
            <span className="text-sm font-normal text-gray-500 ml-2">
              ({filteredAuctions.length} items)
            </span>
          </h2>
        </div>

        {filteredAuctions.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-sm shadow-sm border border-gray-200">
            <p className="text-gray-500 text-lg">
              {searchQuery
                ? "No auctions match your search."
                : filter === "all"
                ? "No auctions available at the moment."
                : "No auctions found in this category."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 3xl:grid-cols-4 place-items-center gap-6">
            {filteredAuctions.map((auction) => (
              <AuctionCard key={auction._id} auction={auction} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default AuctionList;