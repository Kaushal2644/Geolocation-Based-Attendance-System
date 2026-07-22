import { Card } from "./Card";

export function ChartCard({ title, subtitle, children }) {
  return (
    <Card
      title={title}
      subtitle={subtitle}
      className="dashboard-animate transition-shadow hover:shadow-md"
    >
      <div className="h-72">{children}</div>
    </Card>
  );
}

