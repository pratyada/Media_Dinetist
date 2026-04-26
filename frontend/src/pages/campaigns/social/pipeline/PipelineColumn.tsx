import { Box, Chip, Typography } from '@mui/material';
import { Droppable } from '@hello-pangea/dnd';
import { IContent } from 'src/hooks/query/content/useFetchContents';
import PipelineCard from './PipelineCard';

const STAGE_CONFIG: Record<string, { label: string; color: string }> = {
  brain_dump: { label: 'Brain Dump', color: '#8b5cf6' },
  idea: { label: 'Ideas', color: '#06b6d4' },
  draft: { label: 'Drafts', color: '#3b82f6' },
  needs_review: { label: 'Needs Review', color: '#f59e0b' },
  approved: { label: 'Approved', color: '#10b981' },
  scheduled: { label: 'Scheduled', color: '#6366f1' },
  posted: { label: 'Posted', color: '#22c55e' },
  archive: { label: 'Archive', color: '#6b7280' },
};

interface PipelineColumnProps {
  stage: string;
  items: IContent[];
  count: number;
  onCardClick: (item: IContent) => void;
  onRefetch?: () => void;
}

const PipelineColumn = ({ stage, items, count, onCardClick, onRefetch }: PipelineColumnProps) => {
  const config = STAGE_CONFIG[stage] || { label: stage, color: '#6b7280' };

  return (
    <Box
      sx={{
        minWidth: 280,
        maxWidth: 320,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      {/* Column Header */}
      <Box
        sx={{
          px: 2,
          py: 1.5,
          borderTop: `3px solid ${config.color}`,
          bgcolor: 'background.paper',
          borderRadius: '8px 8px 0 0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Typography variant="subtitle2" fontWeight={700} sx={{ textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: 0.5 }}>
          {config.label}
        </Typography>
        <Chip
          label={count}
          size="small"
          sx={{
            height: 22,
            minWidth: 22,
            fontSize: '0.7rem',
            fontWeight: 700,
            bgcolor: config.color,
            color: '#fff',
          }}
        />
      </Box>

      {/* Droppable Area */}
      <Droppable droppableId={stage}>
        {(provided, snapshot) => (
          <Box
            ref={provided.innerRef}
            {...provided.droppableProps}
            sx={{
              flex: 1,
              overflowY: 'auto',
              p: 1,
              bgcolor: snapshot.isDraggingOver ? 'action.hover' : 'grey.50',
              borderRadius: '0 0 8px 8px',
              minHeight: 100,
              transition: 'background-color 0.2s',
            }}
          >
            {items.map((item, index) => (
              <PipelineCard
                key={item._id}
                item={item}
                index={index}
                onClick={onCardClick}
                onRefetch={onRefetch}
              />
            ))}
            {provided.placeholder}

            {items.length === 0 && !snapshot.isDraggingOver && (
              <Box sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="caption" color="text.disabled">
                  Drop items here
                </Typography>
              </Box>
            )}
          </Box>
        )}
      </Droppable>
    </Box>
  );
};

export default PipelineColumn;
