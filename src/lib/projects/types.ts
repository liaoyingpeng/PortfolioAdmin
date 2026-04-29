export type Project = {
  id: number;
  title: string;
  subtitle: string | null;
  description: string | null;
  image_url: string | null;
  tech_stack: string | null;
  demo_url: string | null;
  category: string | null;
  gallery_urls: string[] | null;
};

export type ProjectInput = {
  title: string;
  subtitle: string | null;
  description: string | null;
  image_url: string | null;
  tech_stack: string | null;
  demo_url: string | null;
  category: string | null;
  gallery_urls: string[] | null;
};
