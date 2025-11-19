import { PositionAnchor } from './types';

export const FONTS = [
  { name: 'Inter', value: 'Inter' },
  { name: 'Roboto', value: 'Roboto' },
  { name: 'Montserrat', value: 'Montserrat' },
  { name: 'Playfair Display', value: 'Playfair Display' },
  { name: 'Arial', value: 'Arial' },
  { name: 'Verdana', value: 'Verdana' },
  { name: 'Courier New', value: 'Courier New' },
];

export const ANCHORS = [
  { id: PositionAnchor.TOP_LEFT, label: 'Top Left' },
  { id: PositionAnchor.TOP_CENTER, label: 'Top Center' },
  { id: PositionAnchor.TOP_RIGHT, label: 'Top Right' },
  { id: PositionAnchor.CENTER_LEFT, label: 'Center Left' },
  { id: PositionAnchor.CENTER, label: 'Center' },
  { id: PositionAnchor.CENTER_RIGHT, label: 'Center Right' },
  { id: PositionAnchor.BOTTOM_LEFT, label: 'Bottom Left' },
  { id: PositionAnchor.BOTTOM_CENTER, label: 'Bottom Center' },
  { id: PositionAnchor.BOTTOM_RIGHT, label: 'Bottom Right' },
  { id: PositionAnchor.TILED, label: 'Tiled Pattern' },
];
