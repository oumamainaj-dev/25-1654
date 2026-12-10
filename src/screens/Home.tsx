import SiteLayout from "../components/SiteLayout";
import Hero from "../components/home/Hero";
import {
  BrowseBy, FlashDeals, HowItWorks, ImportSection, Inventory, QuickSearch, RoutesStrip, Segments, Wrap,
} from "../components/home/Sections";
import { AboutBand, FaqContact, FinanceTradeIn, Offers, TestDrive } from "../components/home/Forms";

export default function Home() {
  return (
    <SiteLayout>
      <Hero />
      <Wrap>
        <QuickSearch />
      </Wrap>
      <RoutesStrip />
      <FlashDeals />
      <BrowseBy />
      <Inventory />
      <Segments />
      <ImportSection />
      <Offers />
      <HowItWorks />
      <FinanceTradeIn />
      <AboutBand />
      <TestDrive />
      <FaqContact />
    </SiteLayout>
  );
}