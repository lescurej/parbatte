export type VnfBatelleriePdf = {
  id: string;
  label: string;
  url: string;
};

export const VNF_BATELLERIE_PDFS: VnfBatelleriePdf[] = [
  {
    id: "rhone-saone",
    label: "VNF Rhône Saône",
    url: "https://www.vnf.fr/vnf/app/uploads/2024/02/VNF_batellerie_2024_dv_interactif-1.pdf",
  },
  {
    id: "sud-ouest",
    label: "VNF Sud-Ouest",
    url: "https://www.vnf.fr/vnf/app/uploads/2024/01/Avis-Bat-%C2%B01-2025-VNF-Sud-Ouest.pdf",
  },
];
