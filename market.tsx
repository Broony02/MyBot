import { LayoutShell } from "@/components/layout-shell";
import { useBoxListings } from "@/hooks/use-box-listings";
import { BoxListingCard } from "@/components/box-listing-card";
import { Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function MarketPage() {
  const { data: listings, isLoading } = useBoxListings();
  const [search, setSearch] = useState("");

  const filteredListings = listings?.filter(l => 
    l.name.toLowerCase().includes(search.toLowerCase()) || 
    l.sellerIgn.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <LayoutShell>
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Marketplace</h1>
          <p className="text-muted-foreground">Browse boxes for sale from other trainers</p>
        </div>
        
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input 
            placeholder="Search listings..." 
            className="pl-9 bg-[#232428] border-none shadow-inner"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      ) : !filteredListings?.length ? (
        <div className="text-center py-24 bg-[#232428] rounded-xl border border-dashed border-[#3F4147]">
          <p className="text-muted-foreground">No listings found. Check back later!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredListings.map((listing) => (
            <BoxListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </LayoutShell>
  );
}
