import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/features/sipras/dashboard";
import { pageHead } from "@/features/sipras/schema";
export const Route = createFileRoute("/")({
  head: () => pageHead("Dashboard", "Ringkasan inventaris, kondisi barang, kategori dan lokasi UIN Siber Syekh Nurjati Cirebon."),
  component: Dashboard,
});
