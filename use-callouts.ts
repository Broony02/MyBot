import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type CalloutInput } from "@shared/routes";
import { Callout } from "@shared/schema";

export function useCallouts(type?: 'swarm' | 'alpha' | 'pheno') {
  const queryKey = type ? [api.callouts.list.path, type] : [api.callouts.list.path];
  
  return useQuery({
    queryKey,
    queryFn: async () => {
      // Build URL with query params if type is present
      const url = new URL(api.callouts.list.path, window.location.origin);
      if (type) {
        url.searchParams.append('type', type);
      }
      
      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch callouts");
      return api.callouts.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateCallout() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: CalloutInput) => {
      const validated = api.callouts.create.input.parse(data);
      const res = await fetch(api.callouts.create.path, {
        method: api.callouts.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.callouts.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create callout");
      }
      
      return api.callouts.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.callouts.list.path] });
    },
  });
}
