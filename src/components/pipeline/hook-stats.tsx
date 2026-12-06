/** Reply rate by the kind of shared ground the first email led with. */
export function HookStats({ rows }: { rows: [string, { sent: number; replied: number }][] }) {
  return (
    <section className="mx-4 max-w-lg rounded-xl bg-sheet p-5 shadow-panel md:mx-10">
      <h2 className="text-[14px] font-semibold">Replies by what you led with</h2>
      <table className="mt-3 w-full text-[13px]">
        <thead>
          <tr className="text-left text-[12px] text-faded">
            <th className="py-1.5 font-normal">Led with</th>
            <th className="py-1.5 text-right font-normal">Sent</th>
            <th className="py-1.5 text-right font-normal">Replied</th>
            <th className="w-32 py-1.5 pl-4 font-normal">Rate</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([h, v]) => (
            <tr key={h} className="border-t border-rule-soft">
              <td className="py-2">{h}</td>
              <td className="tabular py-2 text-right">{v.sent}</td>
              <td className="tabular py-2 text-right">{v.replied}</td>
              <td className="py-2 pl-4">
                <span className="flex items-center gap-2">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-rule-soft">
                    <span className="block h-full rounded-full bg-verified" style={{ width: `${(v.replied / v.sent) * 100}%` }} />
                  </span>
                  <span className="tabular w-9 text-right text-faded">{Math.round((v.replied / v.sent) * 100)}%</span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
