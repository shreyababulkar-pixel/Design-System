export default function PageHeader({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div style={{ marginBottom: 40 }}>
      <h1
        style={{
          fontSize: 28,
          fontWeight: 600,
          color: "var(--text-primary)",
          letterSpacing: "-0.02em",
          marginBottom: description ? 8 : 0,
        }}
      >
        {title}
      </h1>
      {description && (
        <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>
          {description}
        </p>
      )}
    </div>
  );
}
