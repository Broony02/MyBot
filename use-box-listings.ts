import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type BoxListingInput } from "@shared/routes";

export function useBoxListings() {
  return useQuery({
    queryKey: [api.boxListings.list.path],
    queryFn: async () => {
      const res = await fetch(api.boxListings.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch listings");
      return api.boxListings.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateBoxListing() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: BoxListingInput) => {
      const validated = api.boxListings.create.input.parse(data);
      const res = await fetch(api.boxListings.create.path, {
        method: api.boxListings.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.boxListings.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create listing");
      }
      
      return api.boxListings.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.boxListings.list.path] });
    },
  });
}
