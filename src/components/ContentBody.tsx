import { SliceZone } from "@prismicio/react";
import { components } from "@/slices";
import Bounded from "@/components/Bounded";
import Heading from "@/components/Heading";
import { Content, DateField, isFilled } from "@prismicio/client";

export default function ContentBody({
    page,
}: {
    page: Content.BlogPostDocument | Content.ProjectDocument;
}) {
    function formatDate(date: DateField){
        if (isFilled.date(date)){
            const dateOptions: Intl.DateTimeFormatOptions = 
    {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC", // Prismic dates carry no time, so don't shift them by the server's zone
    };

    return new Intl.DateTimeFormat("en-GB", dateOptions).format(new Date(date))
}
}

    const formattedDate = formatDate(page.data.date)

  return (
    <Bounded as="article">
     <div className="rounded-2xl border-2 border-slate-800 bg-slate-900 px-4 py-10 md:px-8 md:py-20">
        <Heading as="h1">{page.data.title}</Heading>
        <div className="flex gap-4 text-yellow-300 text-xl font-bold">
            {page.tags.map((tag)=>(
                <span key={tag}>{tag}</span>
            ))}
        </div>
        <p className="mt-8 border-b border-slate-600 text-xl font-medium text-slate-300">
            {formattedDate}
        </p>
        <div className="prose prose-lg prose-invert mt-12 w-full max-w-none md:mt-20">
        <SliceZone slices={page.data.slices} components={components} />
        </div>
     </div>
   </Bounded>
  );
}