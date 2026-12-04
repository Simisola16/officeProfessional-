"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function FaqAccordion({
  items,
}: {
  items: { id?: string; question: string; answer: string }[];
}) {
  if (items.length === 0) return null;
  return (
    <div className="rounded-xl border border-[#DCE4EE] bg-white px-6 shadow-[0_1px_2px_rgba(11,31,58,0.04)]">
      <Accordion type="single" collapsible className="w-full">
        {items.map((item, idx) => (
          <AccordionItem
            key={item.id ?? `${idx}-${item.question}`}
            value={item.id ?? `faq-${idx}`}
          >
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
