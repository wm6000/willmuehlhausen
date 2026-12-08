/**
 * The primitive layer. Pages and components import from "@/ui" and never name a
 * subfolder, so the split below can change without touching a consumer.
 *
 * Raw DOM tags are legal only inside this directory — see scripts/check-structure.mjs.
 */

export { cx } from "@/ui/cx";
export type { ClassValue } from "@/ui/cx";

export { Text } from "@/ui/text/Text";
export type { TextProps, TextSize, TextTone, TextWeight } from "@/ui/text/Text";
export { Heading } from "@/ui/text/Heading";
export type { HeadingProps } from "@/ui/text/Heading";
export { Link, NavigationLink } from "@/ui/text/Link";
export type { LinkProps, LinkVariant, NavigationLinkProps } from "@/ui/text/Link";

export { Stack } from "@/ui/box/Stack";
export type { Align, Gap, Justify, StackProps } from "@/ui/box/Stack";
export { Row } from "@/ui/box/Row";
export type { RowProps } from "@/ui/box/Row";
export { Grid } from "@/ui/box/Grid";
export type { GridProps } from "@/ui/box/Grid";
export { Box } from "@/ui/box/Box";
export type { BoxBackground, BoxPad, BoxProps } from "@/ui/box/Box";
export { Section } from "@/ui/box/Section";
export type { SectionProps } from "@/ui/box/Section";

export { MapFooter } from "@/ui/controls/MapFooter";
export { MapSheet } from "@/ui/controls/MapSheet";
export type { MapSheetProps, SheetCover } from "./controls/MapSheet";
export { Button } from "@/ui/controls/Button";
export type { ButtonProps, ButtonSize, ButtonVariant } from "@/ui/controls/Button";
export { ButtonLink } from "@/ui/controls/ButtonLink";
export type { ButtonLinkProps } from "@/ui/controls/ButtonLink";
export { Range } from "@/ui/controls/Range";
export { Segmented } from "@/ui/controls/Segmented";
export type { SegmentedOption, SegmentedProps } from "@/ui/controls/Segmented";
export type { RangeProps } from "@/ui/controls/Range";
export { Field, fieldDescribedBy } from "@/ui/inputs/Field";
export type { FieldProps } from "@/ui/inputs/Field";
export { Textarea } from "@/ui/inputs/Textarea";
export type { TextareaProps } from "@/ui/inputs/Textarea";
export { Switch } from "@/ui/inputs/Switch";
export type { SwitchProps } from "@/ui/inputs/Switch";

export { Card } from "@/ui/display/Card";
export type { CardProps } from "@/ui/display/Card";
export { Badge } from "@/ui/display/Badge";
export type { BadgeProps, BadgeTone } from "@/ui/display/Badge";
export { Dot } from "@/ui/display/Dot";
export type { DotProps } from "@/ui/display/Dot";
export { Icon } from "@/ui/display/Icon";
export type { IconName, IconProps } from "@/ui/display/Icon";
export { Figure } from "@/ui/display/Figure";
export type { FigureProps } from "@/ui/display/Figure";
export { Clip } from "@/ui/display/Clip";
export type { ClipProps } from "@/ui/display/Clip";

export { FlightMap } from "@/ui/escapes/flight/FlightMap";
export type { FlightArea, FlightCamera, FlightMapProps, FlightMarker, FlightPadding } from "@/ui/escapes/flight/FlightMap";
export { FlightLabel, FlightLogo, FlightPin } from "@/ui/escapes/flight/FlightPins";
export type { FlightLabelProps, FlightLogoProps, FlightPinProps } from "@/ui/escapes/flight/FlightPins";
export { SkipLink } from "@/ui/escapes/SkipLink";
export type { SkipLinkProps } from "@/ui/escapes/SkipLink";
export { VisuallyHidden } from "@/ui/escapes/VisuallyHidden";
export type { VisuallyHiddenProps } from "@/ui/escapes/VisuallyHidden";
export { Bars } from "@/ui/display/Bars";
export type { Bar, BarsProps, BarTone } from "@/ui/display/Bars";
export { Diagram } from "@/ui/escapes/Diagram";
export type { DiagramEdge, DiagramNode, DiagramProps } from "@/ui/escapes/Diagram";
export { MapAreas, MapChip, MapPin, MapStage } from "@/ui/escapes/MapStage";
export type { MapAreaLink, MapAreasProps, MapChipProps, MapPinProps, MapPoint, MapStageProps } from "@/ui/escapes/MapStage";
export { ViewPin } from "@/ui/escapes/ViewPin";
export type { ViewPinProps } from "@/ui/escapes/ViewPin";
export { TopoMap } from "@/ui/escapes/TopoMap";
export type { TopoContour, TopoMapProps } from "@/ui/escapes/TopoMap";
export { MountPoint } from "@/ui/escapes/MountPoint";
export type { MountPointProps } from "@/ui/escapes/MountPoint";
