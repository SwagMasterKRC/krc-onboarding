export type Profile = {
  id: string;
  full_name: string;
  role: string | null;
  is_admin: boolean;
  start_date: string | null;
};

export type ModuleItem = {
  id: string;
  module_id: string;
  item_type: "video" | "deck" | "pdf" | "quiz";
  title: string;
  duration_label: string | null;
  content_ref: string | null;
  sort_order: number;
};

export type Module = {
  id: string;
  title: string;
  category: string;
  duration_label: string | null;
  sort_order: number;
  items: ModuleItem[];
};

export type UserProgress = {
  user_id: string;
  item_id: string;
  completed_at: string;
  quiz_score: number | null;
};
