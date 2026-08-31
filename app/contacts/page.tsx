import type { Metadata } from "next";
import { ContactsView } from "./contacts-view";

export const metadata: Metadata = {
  title: "Контакты",
  description:
    "Связаться с Lit Energy: телефон, почта, адрес офиса, форма обратной связи и соцсети.",
};

export default function ContactsPage() {
  return <ContactsView />;
}
