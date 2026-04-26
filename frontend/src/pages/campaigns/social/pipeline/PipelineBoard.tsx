import { Box } from '@mui/material';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import toast from 'react-hot-toast';
import { IContent } from 'src/hooks/query/content/useFetchContents';
import { IPipelineData } from 'src/hooks/query/content/useFetchPipeline';
import useMoveContent from 'src/hooks/mutation/content/useMoveContent';
import PipelineColumn from './PipelineColumn';
import BrainDumpInput from './BrainDumpInput';

const PIPELINE_STAGES = [
  'brain_dump',
  'idea',
  'draft',
  'needs_review',
  'approved',
  'scheduled',
  'posted',
  'archive',
];

interface PipelineBoardProps {
  data: IPipelineData;
  onRefetch: () => void;
  onCardClick: (item: IContent) => void;
}

const PipelineBoard = ({ data, onRefetch, onCardClick }: PipelineBoardProps) => {
  const moveMutation = useMoveContent();

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    )
      return;

    moveMutation.mutate({
      id: draggableId,
      data: {
        pipelineStage: destination.droppableId,
        position: destination.index,
      },
      onSuccess: () => {
        onRefetch();
      },
      onError: (err) => {
        toast.error(err.response?.data?.message || 'Failed to move');
        onRefetch();
      },
    });
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Box
        sx={{
          display: 'flex',
          gap: 1.5,
          overflowX: 'auto',
          height: 'calc(100vh - 220px)',
          pb: 2,
          '&::-webkit-scrollbar': { height: 8 },
          '&::-webkit-scrollbar-thumb': {
            bgcolor: 'grey.400',
            borderRadius: 4,
          },
        }}
      >
        {PIPELINE_STAGES.map((stage) => {
          const stageData = data[stage] || { items: [], count: 0 };

          return (
            <Box key={stage} sx={{ display: 'flex', flexDirection: 'column', minWidth: 280 }}>
              {stage === 'brain_dump' && (
                <BrainDumpInput onSuccess={onRefetch} />
              )}
              <PipelineColumn
                stage={stage}
                items={stageData.items}
                count={stageData.count}
                onCardClick={onCardClick}
                onRefetch={onRefetch}
              />
            </Box>
          );
        })}
      </Box>
    </DragDropContext>
  );
};

export default PipelineBoard;
