import {
  Box,
  Image,
  Badge,
  Text,
  VStack,
  Heading,
  AspectRatio,
  Icon,
} from '@chakra-ui/react';
import { FaImage } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useConfig } from '@/context/ConfigContext';

interface EventCardProps {
  id?: string | number;
  nombre: string;
  imagenUrl?: string;
  duracion?: number;
  estado?: string;
  onClick?: (id: string | number) => void; 
}

const EventCard = ({ id, nombre, imagenUrl, duracion, estado, onClick }: EventCardProps) => {
  const navigate = useNavigate();
  const { config } = useConfig();

  // Colores dinámicos desde la configuración
  const accentColor = config?.color_acento || "#cc0000";

  const handleClick = () => {
    if (onClick) {
      if (id) {
        onClick(id);
      }
    } else if (id) {
      navigate(`/ver-evento/${id}`);
    }
  };

  const getBadgeColor = (estado?: string) => {
    if (estado === 'Abierto' || estado === 'En_Curso') return 'green';
    if (estado === 'Borrador') return 'yellow';
    return 'gray';
  };

  return (
    <Box
      minW="240px"
      maxW="280px"
      bg="white"
      borderWidth="1px"
      borderColor="gray.200"
      borderRadius="lg"
      overflow="hidden"
      boxShadow="sm"
      transition="all 0.2s"
      _hover={{ 
        boxShadow: 'md', 
        transform: 'translateY(-2px)',
        borderColor: accentColor
      }}
      onClick={handleClick}
      cursor="pointer"
    >
      <AspectRatio ratio={16 / 9}>
        {imagenUrl ? (
          <Image src={imagenUrl} alt={`Imagen de ${nombre}`} objectFit="cover" />
        ) : (
          <VStack bg="gray.50" justify="center">
            <Icon as={FaImage} boxSize="30px" color="gray.400" />
          </VStack>
        )}
      </AspectRatio>

      <Box p={4}>
        <Heading
          as="h4"
          size="sm"
          fontWeight="600"
          lineHeight="tight"
          truncate
          mb={2}
          color="gray.700"
        >
          {nombre}
        </Heading>

        {(duracion !== undefined && duracion > 0) || estado ? (
          <VStack align="flex-start" mt={2} padding={1}>
            {duracion !== undefined && duracion > 0 && (
              <Text fontSize="xs" color="gray.600">
                Duración: <strong>{duracion}h</strong>
              </Text>
            )}
            {estado && (
              <Badge 
                variant="subtle" 
                colorScheme={getBadgeColor(estado)}
                fontSize="0.65rem"
                textTransform="capitalize"
              >
                {estado.toLowerCase().replace('_', ' ')}
              </Badge>
            )}
          </VStack>
        ) : null}
      </Box>
    </Box>
  );
};

export default EventCard;