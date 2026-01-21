import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import ListItemIcon from '@mui/material/ListItemIcon';
import Chip from '@mui/material/Chip';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import WidgetsIcon from '@mui/icons-material/Widgets';
import HomeIcon from '@mui/icons-material/Home';
import ExploreIcon from '@mui/icons-material/Explore';
import StraightenIcon from '@mui/icons-material/Straighten';
import SearchIcon from '@mui/icons-material/Search';
import LayersIcon from '@mui/icons-material/Layers';
import MapIcon from '@mui/icons-material/Map';
import CreateIcon from '@mui/icons-material/Create';
import ListAltIcon from '@mui/icons-material/ListAlt';
import { useMapStore } from '../../store/mapStore';
import type { WidgetType, WidgetPosition, WidgetConfig } from '../../types';

const widgetTypes: {
  value: WidgetType;
  label: string;
  icon: React.ReactNode;
  description: string;
}[] = [
  { value: 'Home', label: 'Home', icon: <HomeIcon />, description: 'Return to initial extent' },
  { value: 'Compass', label: 'Compass', icon: <ExploreIcon />, description: 'Show map orientation' },
  { value: 'ScaleBar', label: 'Scale Bar', icon: <StraightenIcon />, description: 'Display map scale' },
  { value: 'Search', label: 'Search', icon: <SearchIcon />, description: 'Search locations' },
  { value: 'Legend', label: 'Legend', icon: <ListAltIcon />, description: 'Show layer symbols' },
  { value: 'LayerList', label: 'Layer List', icon: <LayersIcon />, description: 'Toggle layer visibility' },
  { value: 'BasemapGallery', label: 'Basemap Gallery', icon: <MapIcon />, description: 'Change basemap' },
  { value: 'Sketch', label: 'Sketch', icon: <CreateIcon />, description: 'Draw on map' },
  { value: 'Expand', label: 'Expand Container', icon: <WidgetsIcon />, description: 'Expandable widget' },
];

const positions: { value: WidgetPosition; label: string }[] = [
  { value: 'top-left', label: 'Top Left' },
  { value: 'top-right', label: 'Top Right' },
  { value: 'bottom-left', label: 'Bottom Left' },
  { value: 'bottom-right', label: 'Bottom Right' },
];

function getWidgetIcon(type: WidgetType): React.ReactNode {
  const widget = widgetTypes.find((w) => w.value === type);
  return widget?.icon || <WidgetsIcon />;
}

export default function WidgetBuilder() {
  const { widgets, addWidget, removeWidget } = useMapStore();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [newWidget, setNewWidget] = useState<{
    type: WidgetType;
    position: WidgetPosition;
    expand: boolean;
    expandTooltip: string;
  }>({
    type: 'Home',
    position: 'top-left',
    expand: false,
    expandTooltip: '',
  });

  const handleAddWidget = () => {
    addWidget({
      type: newWidget.type,
      position: newWidget.position,
      expand: newWidget.expand,
      expandTooltip: newWidget.expandTooltip || newWidget.type,
    });

    setNewWidget({
      type: 'Home',
      position: 'top-left',
      expand: false,
      expandTooltip: '',
    });
    setDialogOpen(false);
  };

  // Group widgets by position
  const groupedWidgets = widgets.reduce(
    (acc, widget) => {
      if (!acc[widget.position]) {
        acc[widget.position] = [];
      }
      acc[widget.position].push(widget);
      return acc;
    },
    {} as Record<WidgetPosition, WidgetConfig[]>
  );

  return (
    <Box sx={{ p: 2 }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <WidgetsIcon fontSize="small" color="primary" />
          <Typography variant="subtitle2" color="primary">
            Widgets ({widgets.length})
          </Typography>
        </Box>
        <Button
          size="small"
          startIcon={<AddIcon />}
          onClick={() => setDialogOpen(true)}
          variant="outlined"
        >
          Add Widget
        </Button>
      </Box>

      {widgets.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            py: 4,
            color: 'text.secondary',
          }}
        >
          <WidgetsIcon sx={{ fontSize: 48, opacity: 0.3 }} />
          <Typography variant="body2" sx={{ mt: 1 }}>
            No widgets added yet
          </Typography>
          <Typography variant="caption">
            Click "Add Widget" to add map controls
          </Typography>
        </Box>
      ) : (
        <Box>
          {positions.map((pos) => {
            const posWidgets = groupedWidgets[pos.value] || [];
            if (posWidgets.length === 0) return null;

            return (
              <Box key={pos.value} sx={{ mb: 2 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontWeight: 500, mb: 1, display: 'block' }}
                >
                  {pos.label}
                </Typography>
                <List dense disablePadding>
                  {posWidgets.map((widget) => (
                    <ListItem
                      key={widget.id}
                      sx={{
                        bgcolor: 'rgba(255,255,255,0.02)',
                        borderRadius: 1,
                        mb: 0.5,
                      }}
                      secondaryAction={
                        <IconButton
                          size="small"
                          onClick={() => removeWidget(widget.id)}
                          color="error"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      }
                    >
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        {getWidgetIcon(widget.type)}
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body2">{widget.type}</Typography>
                            {widget.expand && (
                              <Chip label="Expandable" size="small" variant="outlined" />
                            )}
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </Box>
            );
          })}
        </Box>
      )}

      {/* Available Widgets Overview */}
      <Box sx={{ mt: 3 }}>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
          Available Widgets:
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
          {widgetTypes.map((wt) => {
            const isAdded = widgets.some((w) => w.type === wt.value);
            return (
              <Chip
                key={wt.value}
                label={wt.label}
                size="small"
                variant={isAdded ? 'filled' : 'outlined'}
                color={isAdded ? 'primary' : 'default'}
                sx={{ fontSize: 11 }}
              />
            );
          })}
        </Box>
      </Box>

      {/* Add Widget Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Widget</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Widget Type</InputLabel>
              <Select
                value={newWidget.type}
                label="Widget Type"
                onChange={(e) =>
                  setNewWidget({
                    ...newWidget,
                    type: e.target.value as WidgetType,
                    expandTooltip: e.target.value as string,
                  })
                }
              >
                {widgetTypes.map((wt) => (
                  <MenuItem key={wt.value} value={wt.value}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {wt.icon}
                      <Box>
                        <Typography variant="body2">{wt.label}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {wt.description}
                        </Typography>
                      </Box>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small">
              <InputLabel>Position</InputLabel>
              <Select
                value={newWidget.position}
                label="Position"
                onChange={(e) =>
                  setNewWidget({
                    ...newWidget,
                    position: e.target.value as WidgetPosition,
                  })
                }
              >
                {positions.map((pos) => (
                  <MenuItem key={pos.value} value={pos.value}>
                    {pos.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControlLabel
              control={
                <Switch
                  checked={newWidget.expand}
                  onChange={(e) =>
                    setNewWidget({ ...newWidget, expand: e.target.checked })
                  }
                />
              }
              label="Wrap in Expand widget"
            />

            {newWidget.expand && (
              <TextField
                label="Expand Tooltip"
                size="small"
                fullWidth
                value={newWidget.expandTooltip}
                onChange={(e) =>
                  setNewWidget({ ...newWidget, expandTooltip: e.target.value })
                }
                placeholder="Click to expand"
              />
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAddWidget} variant="contained">
            Add Widget
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
