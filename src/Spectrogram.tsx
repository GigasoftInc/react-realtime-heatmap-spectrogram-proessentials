import { useRef, type MouseEvent, type Ref } from 'react';
import { Pesgo, type PesgoChart, type PesgoEnums } from 'proessentials-react';
import { BACKGROUND, chartColors, TEXT } from './colors';
import type { Settings } from './settings';
import { RATE, type Stream } from './stream';

/** A place in the heatmap, x and y in pixels of the chart. */
export interface Place {
  x: number;
  y: number;
}

interface Props {
  chart: Ref<PesgoChart>;
  stream: Stream;
  settings: Settings;
  /** The place under the mouse, undefined outside of the chart. */
  onPoint: (place?: Place) => void;
}

/** The heatmap: time to the right, frequency upwards, level as color. */
export function Spectrogram({ chart, stream, settings, onPoint }: Props) {
  const shown = useRef<Stream>(undefined);

  function point(event: MouseEvent<HTMLDivElement>) {
    const { left, top } = event.currentTarget.getBoundingClientRect();
    // The right button opens the popup menu.
    onPoint(event.button === 2 ? undefined : { x: event.clientX - left, y: event.clientY - top });
  }

  return (
    <Pesgo
      ref={chart}
      className="chart"
      deps={[stream, settings.palette, settings.quietest, settings.loudest, settings.logarithmic]}
      onInit={(Pesgo1, E) => {
        initialize(Pesgo1, E, stream);
        draw(Pesgo1, E, stream, settings);
        shown.current = stream;
      }}
      onUpdate={(Pesgo1, E) => {
        // Other colors and levels keep the zoom.
        if (shown.current !== stream) Pesgo1.PeGrid.Zoom.Mode = false;
        draw(Pesgo1, E, stream, settings);
        shown.current = stream;
      }}
      onPointerMove={point}
      onPointerDown={point}
      onPointerUp={point}
      onWheel={point}
      onPointerLeave={() => onPoint(undefined)}
    />
  );
}

function initialize(Pesgo1: PesgoChart, E: PesgoEnums, { rows, columns, frequencies }: Stream) {
  // Every row has the same times and every column the same frequencies. All streams have the same size.
  Pesgo1.PeData.Subsets = rows;
  Pesgo1.PeData.Points = columns;
  Pesgo1.PeData.DuplicateDataX = E.DuplicateData.PointIncrement;
  Pesgo1.PeData.DuplicateDataY = E.DuplicateData.SubsetIncrement;
  Pesgo1.PeData.Y.CopyFrom(frequencies, 1, rows);

  Pesgo1.PeConfigure.RenderEngine = E.RenderEngine.Direct3D;
  Pesgo1.PePlot.Allow.ContourColors = true;
  Pesgo1.PePlot.Method = E.SGraphPlottingMethod.ContourColors;

  // The graphics card builds the picture from the levels.
  Pesgo1.PeData.ComputeShader = true;
  Pesgo1.PeData.StagingBufferX = true;
  Pesgo1.PeData.StagingBufferY = true;
  Pesgo1.PeData.StagingBufferZ = true;

  Pesgo1.PeString.MainTitle = '';
  Pesgo1.PeString.SubTitle = '';
  Pesgo1.PeString.XAxisLabel = 'Seconds';
  Pesgo1.PeString.YAxisLabel = 'Hz';
  Pesgo1.PeColor.BitmapGradientMode = false;
  Pesgo1.PeColor.QuickStyle = E.QuickStyle.DarkNoBorder;
  Pesgo1.PeColor.Desk = BACKGROUND;
  Pesgo1.PeColor.GraphBackground = BACKGROUND;
  Pesgo1.PeColor.Text = TEXT;
  Pesgo1.PeFont.Fixed = true;
  Pesgo1.PeFont.FontSize = E.FontSize.Medium;
  Pesgo1.PeLegend.Show = false;
  Pesgo1.PeGrid.LineControl = E.GridLineControl.None;
  Pesgo1.PeGrid.GridBands = false;
  Pesgo1.PeGrid.Option.LogScaleExpLabels = false;
  Pesgo1.PeGrid.Configure.AutoMinMaxPadding = 0;
  Pesgo1.PeGrid.Configure.ManualScaleControlX = E.ManualScaleControl.MinMax;
  Pesgo1.PeGrid.Configure.ManualScaleControlY = E.ManualScaleControl.MinMax;
  Pesgo1.PeGrid.Configure.ManualScaleControlZ = E.ManualScaleControl.MinMax;
  Pesgo1.PeGrid.Configure.ManualMinY = frequencies[0];
  Pesgo1.PeGrid.Configure.ManualMaxY = frequencies[rows - 1];

  const { Allow, Menu, Scrollbar } = Pesgo1.PeUserInterface;
  Allow.FocalRect = false;
  Allow.Zooming = E.AllowZooming.HorzAndVert;
  Allow.ZoomStyle = E.ZoomStyle.Ro2Not;
  Scrollbar.MouseWheelFunction = E.MouseWheelFunction.HorizontalVerticalZoom;
  Scrollbar.ScrollingHorzZoom = true;
  Scrollbar.ScrollingVertZoom = true;
  Menu.PlotMethod = E.MenuControl.Hide;
  Menu.DataShadow = E.MenuControl.Hide;
  Menu.MarkDataPoints = E.MenuControl.Hide;
  Menu.ShowLegend = E.MenuControl.Hide;
  Menu.LegendLocation = E.MenuControl.Hide;
  Pesgo1.PeConfigure.ImageAdjustTop = 50;
  Pesgo1.PeConfigure.PrepareImages = true;
  Pesgo1.PeConfigure.CacheBmp = true;
}

/** Draws all columns of a stream. */
function draw(Pesgo1: PesgoChart, E: PesgoEnums, stream: Stream, settings: Settings) {
  const { palette, quietest, loudest, logarithmic } = settings;
  const oldest = stream.newest() - stream.columns + 1;
  Pesgo1.PeData.X.CopyFrom(times(oldest, stream.columns), 1, stream.columns);
  Pesgo1.PeData.Z.CopyFrom(levels(stream, oldest, stream.columns, settings), stream.rows, stream.columns);
  showTime(Pesgo1, stream);

  const colors = chartColors(palette);
  Pesgo1.PeColor.ContourColors.clear();
  colors.forEach((value, i) => { Pesgo1.PeColor.ContourColors[i] = value; });
  // The chart has 100 colors at most, the blends included. The color set comes last.
  Pesgo1.PeColor.ContourColorBlends = Math.min(Math.floor(90 / colors.length), 20);
  Pesgo1.PeColor.ContourColorSet = E.ContourColorSet.ContourColors;
  const scale = logarithmic ? E.ScaleControl.Log : E.ScaleControl.Normal;
  if (Pesgo1.PeGrid.Configure.YAxisScaleControl !== scale) {
    Pesgo1.PeGrid.Configure.YAxisScaleControl = scale;
    Pesgo1.PeGrid.Zoom.Mode = false;
  }
  Pesgo1.PeGrid.Configure.ManualMinZ = quietest;
  Pesgo1.PeGrid.Configure.ManualMaxZ = loudest;
  Pesgo1.PeFunction.Force3dxNewColors = true;
  Pesgo1.PeFunction.Force3dxVerticeRebuild = true;
  Pesgo1.PeFunction.ReinitializeResetImage();
}

/** Appends the newest columns. The chart moves the others to the left. */
export function append(Pesgo1: PesgoChart, stream: Stream, added: number, settings: Settings) {
  const first = stream.newest() - added + 1;
  Pesgo1.PeData.Z.AppendData(levels(stream, first, added, settings), added);
  Pesgo1.PeData.X.AppendData(times(first, added), added);
  showTime(Pesgo1, stream);
  Pesgo1.PeFunction.Force3dxVerticeRebuild = true;
  Pesgo1.PeFunction.ReinitializeResetImage();
}

function showTime(Pesgo1: PesgoChart, stream: Stream) {
  const { Configure, Zoom } = Pesgo1.PeGrid;
  const latest = stream.newest() / RATE;
  const oldest = latest - (stream.columns - 1) / RATE;
  Configure.ManualMinX = oldest;
  Configure.ManualMaxX = latest;
  // A zoomed part stays on its sound until that reaches the left edge.
  if (Zoom.Mode && Zoom.MinX < oldest) {
    Zoom.MaxX += oldest - Zoom.MinX;
    Zoom.MinX = oldest;
  }
}

function times(first: number, count: number) {
  return Float32Array.from({ length: count }, (_, i) => (first + i) / RATE);
}

/** Row by row, the way the chart expects it. The chart leaves out what is beyond its colors, so the levels end there. */
function levels(stream: Stream, first: number, count: number, { quietest, loudest }: Settings) {
  const values = new Float32Array(stream.rows * count);
  for (let i = 0; i < count; i++) {
    const column = stream.column(first + i);
    for (let row = 0; row < stream.rows; row++) values[row * count + i] = Math.min(Math.max(column[row], quietest), loudest);
  }
  return values;
}
