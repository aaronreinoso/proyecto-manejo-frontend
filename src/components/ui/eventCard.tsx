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
import { FaImage } from 'react-icons/fa'; // Icono para el placeholder

// --- Colores fijos (sin useColorModeValue) ---
// Basados en los colores de tu Landing.tsx
const CARD_BG = "#FFFFFF";
const BORDER_COLOR = "#E2E8F0"; // gray.200
const PLACEHOLDER_BG = "#F8F9FA"; // gray.50
const TEXT_COLOR = "#555555"; // DARK_TEXT_UTA
const TEXT_COLOR_LIGHT = "#64748B"; // gray.500

// --- Props actualizadas para coincidir con el wireframe ---
interface EventCardProps {
  nombre: string;
  imagenUrl?: string;
  duracion?: number; // en horas
  estado?: string;
  onClick?: () => void;
}

const EventCard = ({ nombre, imagenUrl, duracion, estado, onClick }: EventCardProps) => {

  // Lógica de color para el badge de estado
  const getBadgeColor = (estado?: string) => {
    if (estado === 'Abierto' || estado === 'En_Curso') return 'green';
    if (estado === 'Borrador') return 'yellow';
    return 'gray';
  };

  return (
    <Box
      minW="240px" // Ancho mínimo para la tarjeta
      maxW="280px"
      bg={CARD_BG}
      borderWidth="1px"
      borderColor={BORDER_COLOR}
      borderRadius="lg"
      overflow="hidden"
      boxShadow="sm"
      transition="all 0.2s"
      _hover={{ boxShadow: 'md', transform: 'translateY(-2px)' }}
      onClick={onClick}
      cursor={onClick ? 'pointer' : 'default'}
    >
      {/* Contenedor de la Imagen (como en el wireframe) */}
      <AspectRatio ratio={16 / 9}>
        {imagenUrl ? (
          <Image src={imagenUrl} alt={`Imagen de ${nombre}`} objectFit="cover" />
        ) : (
          // Placeholder si no hay imagen
          <VStack bg={PLACEHOLDER_BG} justify="center">
            <Icon as={FaImage} boxSize="30px" color="gray.400" />
          </VStack>
        )}
      </AspectRatio>

      {/* Contenido de la Tarjeta */}
      <Box p={4}>
        <Heading
          as="h4"
          size="sm"
          fontWeight="600"
          lineHeight="tight"
          truncate // Corta el texto si es muy largo
          mb={2}
          color={TEXT_COLOR}
        >
          {nombre}
        </Heading>

        {/* Renderizado condicional para duración y estado */}
        {(duracion !== undefined && duracion > 0) || estado ? (
          <VStack align="flex-start" mt={2} padding={1}>
            {duracion !== undefined && duracion > 0 && (
              <Text fontSize="xs" color={TEXT_COLOR_LIGHT}>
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
                {/* Muestra el estado en minúsculas */}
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