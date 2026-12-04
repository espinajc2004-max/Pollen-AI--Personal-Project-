import type { Metadata } from "next";
import { BackToTop } from "./_components/BackToTop";
import { FeatureRow } from "./_components/FeatureRow";
import { FeatureSection } from "./_components/FeatureSection";
import { FeatureStrip } from "./_components/FeatureStrip";
import { FinalCta } from "./_components/FinalCta";
import { Hero } from "./_components/Hero";
import { LandingFooter } from "./_components/LandingFooter";
import { LandingHeader } from "./_components/LandingHeader";
import { WhyCards } from "./_components/WhyCards";
import note from "./_images/note.jpg";
import notePhone from "./_images/note-phone.jpg";
import quiz from "./_images/quiz.jpg";
import quizPhone from "./_images/quiz-phone.jpg";
import schedule from "./_images/schedule.jpg";
import schedulePhone from "./_images/schedule-phone.jpg";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: { absolute: "Pollen · The fun way to study" },
  description:
    "Pollen's AI turns your PDFs into quizzes, flashcards and notes, and reads your class schedule from a photo.",
};

export default function Home() {
  return (
    <>
      <LandingHeader />
      <main>
        <Hero />
        <FeatureStrip />
        <FeatureSection>
          <FeatureRow
            id="practice"
            mascot="quiz"
            tone="green"
            icon="quiz"
            label="Practice"
            ai
            title="quizzes from your own notes"
            text="Upload a PDF of your lesson, pick the pages, and Pollen's AI writes a quiz for you. Check each answer and see exactly where it came from."
            points={[
              "AI makes quizzes and flashcards from your PDF",
              "Multiple choice, true or false, identification",
              "A timer and a score for every try",
            ]}
            image={quiz}
            alt="A Pollen quiz question answered correctly, with the page of the PDF the answer came from"
            phone={quizPhone}
            phoneAlt="The quiz on a phone: a correct answer and the PDF line it came from"
          />
          <FeatureRow
            id="notebooks"
            mascot="notebook"
            flip
            tone="blue"
            icon="book_2"
            label="Notebooks"
            ai
            title="a notebook for every subject"
            text="Drop in a PDF and the AI writes a note for each topic. You keep the ones you want, then add headings, tables and checklists."
            points={[
              "AI notes from your PDF, one per topic",
              "A colour for every subject, sorted into categories",
              "Saves as you type",
            ]}
            image={note}
            alt="A Photosynthesis note in the General Biology notebook, with headings, lists and a checklist"
            phone={notePhone}
            phoneAlt="The Photosynthesis note on a phone"
          />
          <FeatureRow
            id="schedule"
            mascot="calendar"
            tone="pink"
            icon="calendar_month"
            label="Schedule"
            ai
            title="your whole week in one look"
            text="Snap a photo of your COR and the AI reads your classes for you. Add your to-dos and drag them to any day."
            points={[
              "AI reads photos and PDFs of your COR",
              "Warns you when two classes clash",
              "A to-do board for the whole week",
            ]}
            image={schedule}
            alt="A colourful weekly class schedule from Monday to Saturday"
            phone={schedulePhone}
            phoneAlt="The schedule on a phone: today's classes and a one-day calendar"
          />
        </FeatureSection>
        <WhyCards />
        <FinalCta />
      </main>
      <LandingFooter />
      <BackToTop />
    </>
  );
}
