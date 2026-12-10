import { useQuery } from "@tanstack/react-query";
import { getEntitlements } from "@/lib/api";

// Returns the current user's purchases + membership status.
// Safe when logged out (returns empty entitlements, no request).
export function useEntitlements() {
  const hasToken = typeof window !== "undefined" && !!localStorage.getItem("sx_token");
  const { data, refetch } = useQuery({
    queryKey: ["entitlements"],
    queryFn: getEntitlements,
    enabled: hasToken,
    staleTime: 30_000,
  });
  const owned = new Set(data?.owned || []);
  const membershipActive = !!data?.membership_active;
  return {
    owned,
    membershipActive,
    refetch,
    // has full access to a creation's paid content
    // le mode d'accès de l'œuvre : achat, abonnement (palier minimum), ou les deux ; la fiche détaillée dit le dernier mot (acces_ok)
    hasAccess: (item) => {
      if (!item?.is_paid || item.acces_ok) return true;
      const a = item.acces || "les_deux";
      return (a !== "abonnement" && owned.has(item.id)) || (a !== "achat" && membershipActive && !item.acces_palier);
    },
    // is a given chapter index locked for this viewer
    chapterLocked: (item, index) =>
      !!item?.is_paid && !item.acces_ok && !(item.acces !== "abonnement" && owned.has(item.id)) && !(item.acces !== "achat" && membershipActive && !item.acces_palier) && index >= (item.free_chapters || 0),
  };
}
