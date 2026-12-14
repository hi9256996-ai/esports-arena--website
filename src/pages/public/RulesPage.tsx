import React from 'react';
import { Link } from 'react-router-dom';
import { useEsports } from '../../context/EsportsContext';

const RULE_SECTIONS = [
  {
    id: 'eligibility',
    title: '01. Eligibility & 100% Free Entry Policy',
    body: [
      'Esports Arena hosts Free Fire tournaments exclusively on a 100% Free Entry basis. No entry fees, deposits, or monetary wagers are ever requested or permitted.',
      'All competitors must compete on an Android or iOS mobile device using an active, unbanned Free Fire account at level 30 or above.',
      'Each individual player may register only one Free Fire UID per tournament. Multi-accounting results in immediate removal.',
    ],
  },
  {
    id: 'fairplay',
    title: '02. Fair Play & Anti-Cheat Enforcement',
    body: [
      'Third-party aim tools, headshot scripts, modified APK files, GFX/config hacks, or PC emulators in mobile lobbies trigger permanent disqualification and platform ban.',
      'Cross-teaming in Solo, Duo, or Squad lobbies is strictly prohibited. Referees review spectator feeds and post-match player reports.',
      'Exploiting map geometry glitches, out-of-bounds bugs, or intentional disconnect abuses forfeits all match points.',
    ],
  },
  {
    id: 'rooms',
    title: '03. Match Room Dispatch & Check-In Protocol',
    body: [
      'Custom Room ID and Password are released exclusively inside the Esports Arena Android App 15 minutes prior to the scheduled start time for verified, registered participants.',
      'Registered players must enter their assigned lobby slot at least 3 minutes before kickoff. Unverified or unregistered UIDs occupying lobby slots will be removed by moderators.',
      'Sharing private room credentials with non-registered players leads to squad disqualification.',
    ],
  },
  {
    id: 'disputes',
    title: '04. Score Verification & Dispute Resolution',
    body: [
      'Captains and Solo participants should capture a screenshot of their final post-match scoreboard showing eliminations and placement.',
      'Any scoring discrepancy or suspected fair-play violation must be filed via the Contact & Support page within 30 minutes of match completion.',
      'Decisions issued by lead tournament moderators after reviewing match evidence are final.',
    ],
  },
];

const PLACEMENT_MATRIX = [
  { rank: '1st (Booyah)', points: 12 },
  { rank: '2nd Place', points: 9 },
  { rank: '3rd Place', points: 8 },
  { rank: '4th Place', points: 7 },
  { rank: '5th Place', points: 6 },
  { rank: '6th Place', points: 5 },
  { rank: '7th Place', points: 4 },
  { rank: '8th Place', points: 3 },
  { rank: '9th Place', points: 2 },
  { rank: '10th Place', points: 1 },
  { rank: '11th – 12th', points: 0 },
];

export function RulesPage() {
  const { store } = useEsports();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="space-y-2 border-b border-slate-800/80 pb-8">
        <p className="text-xs font-mono text-blue-400">Official Competitive Handbook · Free Fire</p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-wide">
          Rules & Regulations
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-2xl">
          Standardized fair-play regulations, check-in protocols, and scoring criteria governing every Esports Arena Free Fire competition.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Rule Sections */}
        <div className="lg:col-span-8 space-y-8">
          {RULE_SECTIONS.map((sec) => (
            <section
              key={sec.id}
              id={sec.id}
              className="bg-[#111726] border border-slate-800/80 rounded-xl p-6 sm:p-7 space-y-4"
            >
              <h2 className="text-xl font-display font-bold text-white tracking-wide">{sec.title}</h2>
              <ul className="space-y-3 text-sm text-slate-300 leading-relaxed list-disc pl-5 marker:text-blue-500">
                {sec.body.map((paragraph, idx) => (
                  <li key={idx}>{paragraph}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        {/* Official Scoring Matrix */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-[#0C101B] border border-slate-800/80 rounded-xl p-6 space-y-4">
            <div>
              <p className="text-xs font-mono text-blue-400">Battle Royale Standard</p>
              <h2 className="text-xl font-display font-bold text-white tracking-wide mt-1">
                Official Scoring Matrix
              </h2>
            </div>

            <div className="flex items-center justify-between py-3 border-y border-slate-800 text-sm">
              <span className="text-slate-300">Per Elimination (Kill)</span>
              <span className="font-mono font-semibold text-blue-400 tabular-nums">
                +{store.platformSettings.pointsPerKill} Point
              </span>
            </div>

            <table className="w-full text-sm">
              <thead className="text-xs text-slate-500 border-b border-slate-800">
                <tr>
                  <th className="py-2 text-left font-medium">Placement</th>
                  <th className="py-2 text-right font-medium">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {PLACEMENT_MATRIX.map((row) => (
                  <tr key={row.rank}>
                    <td className="py-2 text-slate-300">{row.rank}</td>
                    <td className="py-2 text-right font-mono tabular-nums text-slate-100">{row.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-6 space-y-3">
            <h3 className="text-base font-semibold text-white">Need Rule Clarification?</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Submit a ticket to our moderation desk if you need roster change approval or match dispute assistance.
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center w-full px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
            >
              Contact Match Support
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
