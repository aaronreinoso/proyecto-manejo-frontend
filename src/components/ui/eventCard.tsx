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

// --- Colores fijos ---
const CARD_BG = "#FFFFFF";
const BORDER_COLOR = "#E2E8F0";
const PLACEHOLDER_BG = "#F8F9FA";
const TEXT_COLOR = "#555555";
const TEXT_COLOR_LIGHT = "#64748B";

interface EventCardProps {
  id?: string | number;
  nombre: string;
  imagenUrl?: string;
  duracion?: number;
  estado?: string;
  // 🔹 CAMBIO 1: Definimos que onClick recibe un argumento (el id)
  onClick?: (id: string | number) => void; 
}

const EventCard = ({ id, nombre, imagenUrl, duracion, estado, onClick }: EventCardProps) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (onClick) {
      // 🔹 CAMBIO 2: Si hay un onClick personalizado y tenemos un ID, se lo enviamos
      if (id) {
        onClick(id);
      }
    } else if (id) {
      // Comportamiento por defecto si no se pasa onClick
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
      bg={CARD_BG}
      borderWidth="1px"
      borderColor={BORDER_COLOR}
      borderRadius="lg"
      overflow="hidden"
      boxShadow="sm"
      transition="all 0.2s"
      _hover={{ boxShadow: 'md', transform: 'translateY(-2px)' }}
      onClick={handleClick}
      cursor="pointer"
    >
      <AspectRatio ratio={16 / 9}>
        {imagenUrl ? (
          <Image src={imagenUrl} alt={`Imagen de ${nombre}`} objectFit="cover" />
        ) : (
          <VStack bg={PLACEHOLDER_BG} justify="center">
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
          color={TEXT_COLOR}
        >
          {nombre}
        </Heading>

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