import AuctionCard from "../components/AuctionCard.jsx";
import { Link } from "react-router-dom"; // Fixed import
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { dashboardStats } from "../api/auction.js";
import LoadingScreen from "../components/LoadingScreen.jsx";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState(""); // State for search input

  const { data, isLoading } = useQuery({
    queryKey: ["stats"],
    queryFn: () => dashboardStats(),
    staleTime: 30 * 1000,
  });

  // Invalidate cache on mount
  useEffect(() => {
    queryClient.invalidateQueries(["stats"]);
  }, [queryClient]);

  console.log("Dashboard Data:", data?.winningAuctions);

  // Filter auctions based on search query
  const filteredAuctions = data?.latestAuctions?.filter((auction) =>
    [
      auction.itemName,
      auction.itemDescription,
      auction.itemCategory,
      auction.sellerName,
    ].some((field) =>
      field?.toLowerCase().includes(searchQuery.toLowerCase())
    )
  ) || [];

  if (isLoading) return <LoadingScreen />;

  return (
    <div className="bg-gray-50">
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-200">
            <h3 className="text-sm font-medium text-gray-500">
              Total Auctions
            </h3>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {data.totalAuctions}
            </p>
          </div>
          <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-200">
            <h3 className="text-sm font-medium text-gray-500">
              Active Auctions
            </h3>
            <p className="text-2xl font-bold text-green-600 mt-1">
              {data.activeAuctions}
            </p>
          </div>
          <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-200">
            <h3 className="text-sm font-medium text-gray-500">Your Auctions</h3>
            <p className="text-2xl font-bold text-blue-600 mt-1">
              {data.userAuctionCount}
            </p>
          </div>
        </div>

        {/* All Auctions */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">All Auctions</h2>
            <div className="flex items-center space-x-4">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search auctions by name, description, or category"
                className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-600 text-sm w-64"
              />
              <Link
                to="/auction"
                className="text-yellow-600 hover:text-yellow-700 font-medium text-sm hover:underline"
              >
                View More
              </Link>
            </div>
          </div>

          {filteredAuctions.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-sm shadow-sm border border-gray-200">
              <p className="text-gray-500 text-lg">
                {searchQuery
                  ? "No auctions match your search."
                  : "No auctions available at the moment."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 place-items-center gap-4">
              {filteredAuctions.map((auction) => (
                <AuctionCard key={auction._id} auction={auction} />
              ))}
            </div>
          )}
        </div>

        {/* Your Auctions */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Your Auctions</h2>
            <Link
              to="/myauction"
              className="text-yellow-600 hover:text-yellow-700 font-medium text-sm hover:underline"
            >
              View More
            </Link>
          </div>
          {data.latestUserAuctions.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-sm shadow-sm border border-gray-200">
              <p className="text-gray-500 text-lg">
                You haven't created any auctions yet.
              </p>
              <Link to="/create">
                <button className="mt-4 bg-yellow-600 text-white px-6 py-2 rounded-sm hover:bg-yellow-700 transition-colors">
                  Create Your First Auction
                </button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 place-items-center gap-4">
              {data.latestUserAuctions.map((auction) => (
                <AuctionCard key={auction._id} auction={auction} />
              ))}
            </div>
          )}
        </div>

        {/* Winning Auctions */}
        {data.winningAuctions?.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Your Winning Auctions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.winningAuctions.map((auction) => (
                <div
                  key={auction._id}
                  className="bg-white p-4 rounded-md shadow-md border border-gray-200"
                >
                  <img
                    src={auction.itemPhoto || "https://picsum.photos/300"}
                    alt={auction.itemName}
                    className="w-full h-48 object-contain mb-3"
                  />
                  <h3 className="font-semibold text-lg text-gray-900">
                    {auction.itemName}
                  </h3>
                  <p className="text-gray-600 mb-2">
                    {auction.itemDescription}
                  </p>
                  <p className="text-green-600 font-semibold mb-2">
                    Winning Bid: Rs. {auction.currentPrice}
                  </p>
                  <p className="text-sm text-gray-500 mb-2">
                    Seller: {auction.sellerName}
                  </p>
                  <p className="text-sm mb-2">
                    Payment Status:{" "}
                    <span
                      className={
                        auction.isPaid ? "text-green-600" : "text-red-600"
                      }
                    >
                      {auction.isPaid ? "Paid" : "Not Paid"}
                    </span>
                  </p>
                  {auction.isPaid && auction.transactionId && (
                    <p className="text-sm text-gray-500 mb-2">
                      Transaction ID: {auction.transactionId}
                    </p>
                  )}
                  {!auction.isPaid ? (
                    <Link to={`/esewa-payment/${auction._id}`}>
                      <button
                        className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors text-sm font-medium"
                        onClick={() => {
                          console.log("Setting localStorage:", {
                            amount: auction.currentPrice,
                            itemName: auction.itemName,
                            transactionId: `TXN-${auction._id}-${Date.now()}`,
                          });
                          localStorage.setItem("amount", auction.currentPrice);
                          localStorage.setItem("itemName", auction.itemName);
                          localStorage.setItem(
                            "transactionId",
                            `TXN-${auction._id}-${Date.now()}`
                          );
                        }}
                      >
                        Pay Now with eSewa
                      </button>
                    </Link>
                  ) : (
                    <button
                      className="w-full bg-gray-400 text-white py-2 px-4 rounded-md text-sm font-medium cursor-not-allowed"
                      disabled
                    >
                      Already Paid
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Auctions You Bid On */}
        {data.userBids?.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Auctions You Participated In
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 place-items-center gap-4">
              {data.userBids.map((auction) => (
                <AuctionCard key={auction._id} auction={auction} />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;