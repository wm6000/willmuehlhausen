import { Link, NavigationLink, Row, Stack, Text } from "@/ui";
import { EXTERNAL, NAV } from "@/data/site";
import { ThemeToggle } from "@/layout/ThemeToggle";

export type NavDrawerProps = {
  id: string;
};

export function NavDrawer({ id }: NavDrawerProps) {
  return (
    <Stack id={id} className="drawer">
      <Stack as="nav" className="drawer__inner">
        {NAV.map((item) => (
          <NavigationLink key={item.to} to={item.to} end={item.end ?? false} className="drawer__link">
            {item.label}
          </NavigationLink>
        ))}
        <Link to={EXTERNAL.resume} variant="plain" external className="drawer__link">
          Résumé
        </Link>
        <Row justify="between" className="drawer__footer">
          <Text size="sm" tone="muted">
            Theme
          </Text>
          <ThemeToggle />
        </Row>
      </Stack>
    </Stack>
  );
}
