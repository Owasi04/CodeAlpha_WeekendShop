import { Link as RouterLink } from 'react-router-dom';
import { Accordion, AccordionItem, Button, Card, CardBody, Chip } from '@heroui/react';
import { ArrowRight, Compass, Leaf, Sparkles } from 'lucide-react';

const FAQS = [
  {
    key: 'shipping',
    title: 'How quickly do orders ship?',
    body: 'Orders placed before 2:00 PM local time are packed and dispatched within 24 hours on business days. Orders over $50 ship free with carbon-neutral ground delivery.'
  },
  {
    key: 'materials',
    title: 'What materials do you prioritize?',
    body: 'We stick to durable, repairable, or natural materials: 14oz unbleached cotton canvas, kiln-fired stoneware, 120gsm fountain-pen-friendly paper, and thick dye-sublimated PBT.'
  },
  {
    key: 'returns',
    title: 'Can I cancel or return an order?',
    body: 'Placed orders can be cancelled immediately from your Orders Modal or Order History page before dispatch. Delivered items have a 30-day no-hassle return window.'
  },
  {
    key: 'wholesale',
    title: 'Do you offer studio or team bundles?',
    body: 'Yes! Use our Contact page to request custom quantities for office setups, welcome kits, or studio events.'
  }
];

export default function AboutPage() {
  return (
    <div className="space-y-14 pb-8">
      <section className="rounded-3xl border border-divider bg-content1 p-8 sm:p-12 space-y-5">
        <Chip
          size="sm"
          color="secondary"
          variant="flat"
          startContent={<Compass className="w-3.5 h-3.5" />}
          className="font-semibold"
        >
          About Corner Goods
        </Chip>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-foreground max-w-3xl leading-tight">
          Built for the quiet hours at your desk and the first cup of coffee.
        </h1>
        <p className="text-base sm:text-lg text-default-600 max-w-2xl leading-relaxed">
          Corner Goods started as a weekend shelf of items we actually wanted on our own worktables:
          a stoneware mug that holds warmth, a mouse that doesn&apos;t click loudly in shared rooms,
          and paper thick enough for fountain pens.
        </p>
        <div className="pt-2">
          <Button
            as={RouterLink}
            to="/shop"
            color="primary"
            radius="full"
            size="lg"
            endContent={<ArrowRight className="w-4 h-4" />}
          >
            Browse the Catalog
          </Button>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card shadow="none" className="border border-divider bg-content1">
          <CardBody className="p-6 space-y-2.5">
            <Sparkles className="w-6 h-6 text-primary" />
            <h2 className="font-display text-xl font-bold text-foreground">Intentional Design</h2>
            <p className="text-sm text-default-600 leading-relaxed">
              Every object serves a clear daily routine without flashy branding or fragile plastic
              parts.
            </p>
          </CardBody>
        </Card>
        <Card shadow="none" className="border border-divider bg-content1">
          <CardBody className="p-6 space-y-2.5">
            <Leaf className="w-6 h-6 text-secondary" />
            <h2 className="font-display text-xl font-bold text-foreground">Kraft-First Packing</h2>
            <p className="text-sm text-default-600 leading-relaxed">
              We ship exclusively in recyclable corrugated cardboard and paper tape — zero foam
              peanuts.
            </p>
          </CardBody>
        </Card>
        <Card shadow="none" className="border border-divider bg-content1">
          <CardBody className="p-6 space-y-2.5">
            <Compass className="w-6 h-6 text-primary" />
            <h2 className="font-display text-xl font-bold text-foreground">Small-Batch Drops</h2>
            <p className="text-sm text-default-600 leading-relaxed">
              We keep inventory tight so nothing sits in warehouses for years and quality stays
              consistent.
            </p>
          </CardBody>
        </Card>
      </section>

      <section className="max-w-3xl space-y-5">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-default-600 mt-1">
            Everything you might want to know before placing an order.
          </p>
        </div>

        <Accordion variant="bordered" selectionMode="multiple">
          {FAQS.map((faq) => (
            <AccordionItem key={faq.key} aria-label={faq.title} title={faq.title}>
              <p className="text-sm text-default-600 leading-relaxed pb-2">{faq.body}</p>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
}
