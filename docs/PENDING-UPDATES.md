# Pending data updates

Tasks for keeping the tax data current. Federal figures live in `src/lib/marginal-rate.ts` and
`src/lib/fica.ts`; state data lives in `src/lib/state-tax-data.ts`, with bracket tables in its
`BRACKETS` map. Tick an item when it's done, and record every review: move each state you checked to
that day's group in `STATE_REVIEWS` (`state-tax-data.ts`), and update `FEDERAL_INCOME_TAX_CHECKED` or
`FICA_FIGURES_CHECKED` (`review-dates.ts`) after a federal or FICA check (the status strip and
/methodology/ show the federal date; each state page shows its own date).

The review schedule is published on /methodology/: federal and FICA figures when the IRS and SSA
publish the next year's numbers, and all states every January.

## Scheduled

- [ ] **Federal and FICA: 2027 figures (mid-November 2026).** Once the IRS publishes its 2027
      inflation adjustments (Revenue Procedure) and the SSA announces the 2027 wage base, update the
      brackets and standard deductions in `marginal-rate.ts`, the Social Security wage base in
      `fica.ts`, and check the tips and overtime parameters in `obbba-params.ts`. Decide with the
      January state review when the site switches `SITE_TAX_YEAR` to 2027.
  - [x] **Social Security wage base 2027:** $192,300 (SSA, October 14, 2026,
        https://www.ssa.gov/oact/cola/cbb.html), added as `SOCIAL_SECURITY_WAGE_BASE_2027` in
        `fica.ts`. Not used yet: switch to it when the site moves to 2027 (MAINTENANCE.md, section 3.2).
  - [x] **Federal brackets and standard deductions 2027:** IRS Rev. Proc. 2026-35 (published
        November 5, 2026, https://www.irs.gov/pub/irs-drop/rp-26-35.pdf; press release IR-2026-133),
        added as `TAX_BRACKETS_2027`, `STANDARD_DEDUCTION_2027` and
        `ADDITIONAL_STANDARD_DEDUCTION_AGED_2027` in `marginal-rate.ts` (single $16,600, MFJ $33,200,
        HoH $24,925, MFS $16,600; age addition $2,100 unmarried / $1,700 married). Not used yet: switch
        in January (MAINTENANCE.md, section 3.1). Checked in `federal-2027-figures.test.ts`.
  - [x] **Schedule 1-A 2027 (tips, overtime, seniors, car loan interest):** no change. Rev. Proc.
        2026-35 doesn't adjust them, and §§224(b), 225(b), 151(d)(5)(C) and 163(h)(4)(C) set fixed
        amounts with no inflation clause (checked November 12, 2026). `obbba-params.ts` already maps
        2027 to the same parameters.
  - [x] **Paycheck calculator on 2027 (prepared 2026-12-29, publish on January 1, 2027).**
        `PAYCHECK_TAX_YEAR = 2027` in `site.ts`: 2027 brackets, standard deduction and Social Security
        wage base in the paycheck calculator and the home page estimate (reference case 1 is now
        $2,095.21). State income tax and state payroll deductions keep the 2026 state rules, with
        `STATE_RULES_NOTE` next to them. The tax return tools stay on 2026 (MAINTENANCE.md, section 3.0).
  - [ ] **Tax return tools and state pages to 2027 (end of April 2027).** Set `SITE_TAX_YEAR` to 2027
        once the 2027 state rules and Schedule 1-A parameters are in. Before that, download rp-26-35.pdf
        again (https://www.irs.gov/pub/irs-drop/rp-26-35.pdf) and check whether the IRS has corrected two
        things: the start of the head of household 37% bracket ($661,350 against $661,375 for single; the
        two were equal in 2025 and 2026; still $661,350 in secondary sources on 2026-12-29) and the
        "[Release Date, 2026]" placeholder in section 1. If the HoH figure changes, update
        `TAX_BRACKETS_2027.hoh` and `federal-2027-figures.test.ts`.
- [ ] **New York: switch the bracket source (Dec 2026–Jan 2027).** Once the 2026 Form IT-201
      instructions are published, replace `bracketsSource` (currently the NYS-50-T-NYS withholding
      tables) with the IT-201 instructions' tax rate schedule, and confirm the single-filer brackets
      match the ones on the page.
- [x] **California: 2026 brackets, standard deduction and credits (done 2026-12-29).** From FTB Tax News,
      October 2026: Schedules X, Y and Z, $5,900 / $11,800 standard deduction, $158 / $316 credits.
- [ ] **California: 2026 credit phase-out thresholds.** Still the 2025 ones ($252,203 single, $504,411 joint,
      $378,310 HoH): the FTB publishes the complete 2026 amounts "in late December" (Form 540 instructions,
      AGI Limitation Worksheet). Only affects federal AGI over those amounts.
- [ ] **Georgia: check the 2027 rate and standard deduction (January 2027).** HB 463 (2026) cuts the
      rate by 0.125 point a year toward 3.99% only if state revenue conditions are met: confirm whether
      2027 is 4.865% or stays at 4.99%. The single standard deduction is $15,000 from 2026 (Sections 2-3
      and 5-1; `exemptAmount` updated on 2026-10-29) and rises $375 a year from 2027 up to $18,000, with
      each step also tied to revenue: set `exemptAmount` to $15,375 if the 2027 step happens. The state's own
      tips/overtime exclusion ($1,750 each) runs through 2028. Source: `RATE_SOURCES.GA`.
- [ ] **Arizona: confirm the 2026 standard deductions when ADOR publishes the 2026 forms.** The site
      uses $16,100 single, $32,200 married filing jointly, and $24,150 head of household (`BRACKETS.AZ`): A.R.S. 43-1041 (https://www.azleg.gov/ars/43/01041.htm) lists $15,750 for a single
      filer, indexed "in the same manner" as the federal standard deduction (subsection H), and HB 4168
      (2026, signed June 13, 2026) conforms to the IRC as of January 1, 2026. Check the figure against the
      2026 Form 140 instructions or withholding tables. HB 4168 also adds a state subtraction for
      qualified tips and the overtime premium, matching the federal deduction (`AZ` is marked as
      following it, with a `tipsOvertimeNote`).
- [x] **Michigan: link the official notice.** Treasury's notice on the new deductions for qualified
      overtime and tips (https://www.michigan.gov/treasury/reference/taxpayer-notices/notice-regarding-new-deductions-for-qualified-overtime-compensation-and-qualified-tips)
      confirms `TIPS_OVERTIME_NOTES.MI` and "follows"; the April 15, 2026 rate notice confirms 4.25%.
- [ ] **Progressive states: review the 2026 data (October 2026).** Check `estimateRate`, `exemptAmount`,
      `bracketRange` and the note of every `GRAD` state against an official 2026 source, and add a
      `rateSource` for each one verified.
  - [x] **Arkansas:** 3.7% top rate (HB 1001, 2026 First Extraordinary Session), $2,470 standard deduction.
  - [x] **South Carolina:** 1.99% / 5.21% and the SCIAD deduction (H.4216, Act 110 of 2026), with brackets.
  - [x] **West Virginia:** 2026 schedule from SB 392 (2026), with brackets.
  - [x] **Nebraska, Oregon, Rhode Island, Vermont, Virginia:** 2026 exempt amounts and `estimateRate`
        recalibrated at $65,000. The bracket thresholds used for the calibration come from the Tax
        Foundation's February 2026 table: confirm them against each state's 2026 publication. Personal
        exemption credits (Arkansas $29, Nebraska $176) aren't applied; Oregon's $256 is (see below).
  - [x] **Maine:** $21,000 ($15,700 basic standard deduction + $5,300 personal exemption, MRS 2026
        withholding tables, revised August 2026), phased out above $102,250 of Maine income.
        https://www.maine.gov/revenue/sites/maine.gov.revenue/files/inline-files/26_wh_tab_instr_August2026.pdf
  - [x] **Hawaii:** $9,144 ($8,000 standard deduction under Act 46, Announcement 2024-03, + $1,144
        exemption). https://files.hawaii.gov/tax/news/announce/ann24-03.pdf
  - [x] **Wisconsin:** $9,274 at $65,000 ($13,960 less 12% of income over $20,120, + $700 exemption;
        Form 1-ES instructions, D-101A R. 1-26). https://www.revenue.wi.gov/TaxForms2026/2026-Form1-ES-Inst.pdf
  - [x] **Oregon:** `estimateRate` recalibrated to 7.03% with the federal income tax subtraction ($5,620
        at $65,000, under the cap) and the $256 exemption credit. Confirm the 2026 subtraction cap when
        the 2026 Form OR-40 instructions are published.
  - [x] **Vermont:** 2025 tax-year brackets (official rate schedule) with the inflation note, like
        California; 2026 personal exemption $5,400 (TaxTables-2026) + the 2025 standard deduction $7,650
        = $13,050; `estimateRate` 3.51% ($1,823 at $65,000). The "VT Rate Schedules" are withholding
        tables: don't use them for the income tax brackets.
  - [ ] Then the rest of the progressive states, alphabetically.
- [ ] **Vermont: 2026 brackets and standard deduction (January 2027).** When the "Tax Year 2026 Vermont
      Tax Rate Schedules" are published, replace `BRACKETS.VT` (now 2025) and set `year: 2026`, update the
      standard deduction in `exemptAmount` (now the 2025 $7,650 + the 2026 $5,400 exemption), and
      recalibrate `estimateRate` at $65,000.
- [ ] **South Carolina: 2027 bracket indexing (January 2027).** The $30,000 threshold is the 2026 figure;
      H.4216 indexes it under Section 12-6-520 starting in 2027. Update `BRACKETS.SC` and the SC
      reference values in `state-tax-data.test.ts` once SCDOR publishes the 2027 figure.
- [ ] **All states: review the 2027 data (January 15, 2027).** Rates, `exemptAmount`, `estimateRate`,
      `bracketRange`, notes, local tax notes, bracket tables and `sourceUrl` for all 50 states + DC.
      Then update `STATE_TAX_DATA_AS_OF`, move every state to the review date in `STATE_REVIEWS`, set
      `NEXT_FULL_STATE_REVIEW` to the next full review, and update the tax year shown on the pages.
  - [ ] **16 states not confirmed in the November 12, 2026 review** (still dated 2026-09-27). What's missing:
        - **Nevada, New Hampshire:** an official statement of no wage tax for 2026 (leg.state.nv.us and
          revenue.nh.gov returned 403 to automated requests; check in a browser).
        - **Idaho:** everything (tax.idaho.gov didn't respond): 5.3% rate, 0% band, $20,900 untaxed.
        - **Minnesota:** the 2026 indexed bracket thresholds and the $15,300 standard deduction (the DOR site
          has a bot check; the rates in Minn. Stat. 290.06 subd. 2c match).
        - **North Dakota:** the 2026 single brackets (indexed yearly; our $48,475 0% band is the 2025 figure).
        - **Montana, New Jersey, New Mexico:** the 2026 rates, brackets, and deduction or exemption (no readable
          2026 source yet); New Jersey: also the Newark and Jersey City payroll tax note.
        - **Oklahoma:** the 2026 single brackets and the $6,350 standard deduction (the $1,000 exemption matches).
        - **Colorado:** the 2026 rate (the 2025 booklet says 4.4%) and the Denver occupational privilege tax.
        - **Connecticut:** the 2026 brackets and the personal exemption phase-out (only the 2025 CT-1040
          instructions so far).
        - **Alabama:** the standard deduction at $65,000, the federal income tax deduction, and the Birmingham
          1% occupational tax (rates and the $1,500 exemption match).
        - **Delaware:** the Wilmington 1.25% wage tax (rates and the $3,250 standard deduction match the
          Delaware Code as of October 1, 2026).
        - **Indiana:** the $1,000 exemption and the county tax note (2.95% for 2026 matches).
        - **Iowa:** a 2026 source for the 3.8% rate (the 2025 instructions match; the school district surtax
          note matches).
        - **Kansas:** the local tax note (rates, $3,605 standard deduction, and $9,160 exemption match K.S.A.).

- [ ] **Schedule 1-A: final 2026 form and instructions (when the IRS publishes them).** The senior deduction
      and car loan interest calculators follow the 2026 draft Schedule 1-A (https://www.irs.gov/pub/irs-dft/f1040s1a--dft.pdf)
      and the 2025 instructions. When the final form and the 2026 instructions are out, check the amounts,
      thresholds, the birth date cutoff (January 2, 1962), the car loan rounding (part steps rounded up), the
      vehicle and loan requirements (also in TD 10054, effective November 9, 2026), and the wording of each calculator against them,
      then remove `SCHEDULE_1A_DRAFT_NOTICE` (`src/lib/site.ts`) from their assumptions and exports, and drop "draft" from
      the `basis` lines in `src/lib/schedule-1a-summary.ts`. The draft carries the
      total to Form 1040 line 13a (13b in 2025): the site cites no 1040 line numbers for 2026 until then.

- [ ] **Guide "Which states tax tips and overtime": full review (January 2027).** Re-check the category,
      details, official source, and date of all 50 states + DC for tax year 2027, after the January
      sessions start and the 2026 state forms are out. Pay special attention to the states marked
      "Starts from federal AGI and no state deduction was enacted in 2026" (AR, CT, IL, KS, LA, OH, OK,
      UT, WI, WV), the ones checked on a 2025 document (MO, MS, MT, ND, OH), Indiana (deduction for 2026
      only), and Oregon (the SB 1507 referendum). Data: `src/lib/state-tips-overtime.ts`; update the
      `checked` date on every row.

- [ ] **DC tips and overtime: 2026 Form D-40 instructions (when DC publishes them, usually December).**
      DC is "Not yet confirmed": its 2025 decoupling acts were emergency/temporary (Act 26-214, Law 26-89)
      and Congress disapproved the temporary law (Pub. L. 119-78, February 18, 2026). When the 2026 D-40
      instructions are out, check whether DC allows the federal tips and overtime deductions, then set
      `TIPS_OVERTIME_RULES.DC` to the right category with that source.

- [ ] **Oregon: SB 1507 referendum (after the November 2026 election).** A referendum challenges SB 1507's
      disconnections (car loan interest, QSBS, bonus depreciation). Once the result is certified, check
      whether Oregon allows the car loan interest deduction for 2026 and update the car loan calculator FAQ
      ("Can I deduct car loan interest on my state return too?") and, if anything changed, the Oregon row in
      `src/lib/state-tips-overtime.ts`.

- [ ] **Alabama: is the $1,000 overtime cap per person on a joint return? (2026 Form 40 instructions).**
      Act 2026-604 (HB 527) allows qualified overtime "not to exceed one thousand dollars ($1,000) per
      taxpayer", and the ALDOR page doesn't say how that works on a joint return or whether the federal
      income phase-out applies. The tips calculator assumes up to $1,000 for each spouse with overtime
      (the "Both spouses earned qualified overtime" box) and no phase-out, and says the law is unclear.
      Confirm with ALDOR guidance or the 2026 Form 40 instructions, then update
      `TIPS_OVERTIME_RULES.AL` (`own.perTaxpayer`, `calculatorNote`) and the tests.

## After the redesign ships

- [ ] **Bracket engine (approved October 4, 2026).** Replace `exemptAmount × estimateRate` with a
      calculation from `BRACKETS`, in the approved phases. The model has four pieces: deductions and
      exemptions, the bracket schedule, credits, and a **federal income tax deduction** (Oregon with
      its cap, Alabama, and Missouri). Decisions: Arkansas uses the schedule for net income up to
      $94,700, with a note for higher incomes; New York and Connecticut recapture stays a note, not part
      of the calculation; California's 1% Behavioral Health Services Tax is its own row in the
      calculation.
      - [x] Phase 1: the engine (`src/lib/state-bracket-engine.ts`: deduction, brackets, surcharges,
            personal credits, and the federal income tax subtraction, not active yet) runs for California,
            New York, South Carolina, and West Virginia, with single-filer brackets for every filing status.
            The state pages show the $65,000 example bracket by bracket.
      - [x] Phase 2: MFJ and HoH rules (`bracketsByStatus`, `deductionByStatus`, `personalCreditsByStatus`)
            for California, New York, South Carolina, and West Virginia. Married filing separately still uses
            the single rules there, with the single-rates warning.
      - [x] Five more states (2026-10-29): Arizona, Georgia, Maryland, North Carolina, and Oregon on the engine with
            single, MFJ, and HoH rules; Oregon's federal income tax subtraction is on.
      - [ ] Next: move more states as their `BRACKETS` are verified (MAINTENANCE.md, section 3.4), add MFS
            where it differs, turn on the federal income tax subtraction for Alabama and Missouri.
      - [ ] Phase 3 candidates: **Missouri**, with the 2026 brackets from Form 4282 (rev. 03-2026): $16,100
            standard deduction, 0% up to $1,348, 2% to 4.5% in $1,348 steps, 4.7% over $9,436. Its
            `estimateRate` (4.33%) was recalibrated to these brackets on November 12, 2026.
      - [ ] **Maryland: confirm the 2026 standard deduction with the 2026 Form 502 instructions.** The site uses
            $3,350 single and $6,700 joint or head of household, from the Comptroller's 2026 Payment Voucher
            Worksheet; the 2026 MW507 instructions say "Standard deduction is $3,400". HB 411 (2026, $4,100)
            stayed in committee.
      - [ ] **Oregon: head of household standard deduction for 2026.** `BRACKETS.OR` uses the 2025 figure
            ($4,560, OR-40 instructions, Table 5); the 2026 withholding formulas only give single ($2,910) and
            married ($5,820). Update it from the 2026 OR-40 instructions (around January 2027).
      - [ ] **Georgia: how the tips and overtime caps work on a joint return.** HB 463 says overtime "received by a
            full-time employee" (applied per spouse when both have it) and tips "up to $1,750" with no person
            (one cap per return). Check the 2026 IT-511 instructions.
      - [ ] **Maryland FAMLI (January 2027):** contributions start January 1, 2027. Add its employee rate and
            wage cap to `STATE_PAYROLL_RULES.MD` and drop the note-only entry.
      - [ ] Future improvement: a "number of dependents" field in the paycheck and tips calculators, to apply
            dependent credits and exemptions (California's dependent exemption credit, New York's $1,000 and West
            Virginia's $2,000 exemption per dependent). Until then the calculators say "Doesn’t include dependent
            credits or exemptions" next to the state tax for joint and head of household filers.
      - [x] California: Schedules Y and Z, $11,800 joint/HoH deduction and $316 joint credits updated to 2026 (2026-12-29).
      - Utah (credits piece): the taxpayer tax credit (6% of the federal standard deduction, reduced as
        income rises) isn't applied today. Include it with its income phase-out when the engine runs on
        brackets and credits.

## State pages: take-home block (added 2026-12-29)

- [x] Take-home table (single and, where the joint state tax is exact, married filing jointly), payroll
      deductions table with sources, neighbor comparison by take-home pay, no repeated neighbors under
      "Similar states", and the $0 example removed from states with no tax on wages.
- [x] Maryland FAMLI from January 1, 2027: 0.45% employee share up to the Social Security wage base
      (`STATE_PAYROLL_RULES_BY_YEAR[2027].MD`, Maryland Department of Labor).
- [ ] "What changed in 2026" section: not added. Each entry needs its own official source; do it state by
      state during the January review (candidates already sourced in the data: GA HB 463, MO 2026 brackets,
      NY rate cut, OH flat 2.75%, SC H.4216, WV SB 392, MS 4%, WA 2028 tax, Philadelphia wage tax).
- [ ] When other states publish their 2027 payroll rates (CA SDI, WA PFML, NY PFL, NJ, CO, MN...), add them to
      `STATE_PAYROLL_RULES_BY_YEAR[2027]` with `year: 2027`; the "2026 state rules" note then disappears from
      that row by itself.
