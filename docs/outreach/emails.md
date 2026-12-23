# School outreach emails

Nothing here has been sent. Send only after the owner has read and approved it.

The list is in [schools.csv](schools.csv): 27 London schools, sixth forms and colleges. Every address is a general one published on the organisation's own website, checked on 23 December 2026 at the page in `source_url`. No individual's details are included, on purpose.

## Before you send

1. Fill in the sender details below. If you trade as a limited company, add its registered name, number and address to the footer.
2. Use an address you read every day, on your own domain. `okubep@gmail.com` works for replies but looks less like a company.
3. Send one at a time or in very small batches, in term time. Early to mid January is a good moment.
4. Send one follow-up at most, 7 to 10 days later. Then stop.
5. If anyone says no, reply "Done, sorry to trouble you" and add the address to a do-not-contact list. Check that list before every send. Keep the entry; don't delete it.
6. Look at the source page again first. Contact details change.

**The rules, briefly.** The ICO says you don't need consent to email [corporate subscribers](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/business-to-business-marketing/), which are bodies with their own legal status. You must not hide who you are, and you must give a valid address for opting out. The ICO page doesn't mention schools by name, so check with them if you're unsure. If you ever write to a named person's address, UK GDPR applies as well: tell them how you got it and stop if they object.

## Fields

| Field | Where it comes from |
| --- | --- |
| `{{name}}` | `name` in schools.csv |
| `{{opening_line}}` | `opening_line` in schools.csv. Each one is based on the page in `source_url` |
| `{{sender_name}}`, `{{sender_role}}` | You, e.g. Princewill Okube, Founder |
| `{{reply_address}}` | The inbox you read |
| `{{business_details}}` | Registered name, number and address, if you have them |

Footer for every email:

> {{sender_name}}, {{sender_role}}, IlluminatED
> www.illumed.co.uk · {{reply_address}}
> {{business_details}}
>
> I found this address on your website. I'm writing to {{name}} as an organisation, about careers education. Don't want to hear from me again? Reply "no thanks" and I won't email you again.

---

## 1. First email: schools

**Subject:** A careers activity your students can try in one lesson

Hello,

{{opening_line}} I think I've built something that could help.

IllumWorld lets students try a job from a classroom computer. They get a manager, real-looking documents and decisions to make, then feedback and a certificate. A live simulation takes about 30 minutes.

You can set one for a class, see who finished it, and download a report for your careers programme.

It doesn't replace work experience or meeting real employers. It helps students work out what they might like first.

You can try one yourself, free: https://www.illumed.co.uk/world/contracts

Could I show your careers leader round in 20 minutes? Reply with a time, or choose here: https://www.illumed.co.uk/book?for=school

Best wishes,

[footer]

## 2. First email: sixth forms

**Subject:** Helping Year 12 try a career before they apply

Hello,

{{opening_line}} I'm writing because I've built something for students at that exact stage.

IllumWorld lets students try a job for about 30 minutes: data analyst, cyber security analyst, software engineer, nurse and many shorter ones. They make the decisions, write up their work and get feedback.

Anyone who wants to go further can take a career pathway. These run for 8 to 10 weeks, with lessons, marked projects and a certificate that a university or employer can check online.

Students can use it free. A school licence adds class assignments and reports for your careers programme.

Have a look: https://www.illumed.co.uk/pathways

Would 20 minutes with your careers team be useful? Reply with a time, or choose here: https://www.illumed.co.uk/book?for=college

Best wishes,

[footer]

## 3. First email: colleges

**Subject:** Getting students ready for their industry placement

Hello,

{{opening_line}} I'm writing about the weeks before a student starts a placement.

IllumWorld puts students in a simulated working day. They read real-looking documents, make decisions, write a handover and get feedback, so the first day somewhere real feels less new.

It covers technology, healthcare, finance, construction and more. Staff can set simulations for a group, see who has finished and download the results.

To be clear, it isn't an industry placement and doesn't count towards placement hours. It's preparation.

You can try a simulation free: https://www.illumed.co.uk/world/contracts

Could I show your placements or careers team in 20 minutes? Reply with a time, or choose here: https://www.illumed.co.uk/book?for=college

Best wishes,

[footer]

## 4. Follow-up: everyone, once

**Subject:** Re: (the first subject)

Hello,

I wrote last week about IllumWorld, where students try a job from the classroom.

If it's useful, the quickest way to judge it is to do one simulation yourself. It takes about 30 minutes and it's free: https://www.illumed.co.uk/world/contracts

If someone else looks after careers, I'd be grateful if you could pass this on. If it isn't for you, just say so, or ignore this. I won't write again.

Best wishes,

[footer]

---

## What these emails say, and why it's true

- **About 30 minutes:** the live simulations are 25 to 35 minutes (`src/lib/illum-world/live`).
- **8 to 10 weeks, marked projects:** the four published pathways (`src/lib/illum-world/pathways`).
- **A certificate that can be checked online:** `/verify`, which opens without an account.
- **Set work, see who finished, download reports:** the school and careers dashboards, listed on `/schools`.
- **Not placement hours, not a replacement for employer encounters:** say this if asked. Don't soften it.

There are no customer names, results or partners in here, because there are none to quote yet. Add them only when a school has agreed in writing. If someone asks about price, it's on the pricing page: a pilot is £500 a year.
