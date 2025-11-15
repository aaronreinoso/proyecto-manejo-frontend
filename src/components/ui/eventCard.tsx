import {
  Box,
  Image,
  Badge,
  Text,
  Stack,
  Heading,
  Button,
} from '@chakra-ui/react';

interface EventCardProps {
  title: string;
  date: string;
  imageUrl: string;
}

const EventCard = ({ title, date, imageUrl }: EventCardProps) => {
  return (
    <Box
      maxW="sm"
      borderWidth="1px"
      borderRadius="lg"
      overflow="hidden"
      boxShadow="lg"
    >
      <Image src={imageUrl} alt={`Imagen de ${title}`} />
      <Box p="6">
        <Box d="flex" alignItems="baseline">
          <Badge borderRadius="full" px="2" colorScheme="teal">
            Nuevo
          </Badge>
          <Text
            color="gray.500"
            fontWeight="semibold"
            letterSpacing="wide"
            fontSize="xs"
            textTransform="uppercase"
            ml="2"
          >
            {date}
          </Text>
        </Box>

        <Heading
          mt="1"
          fontWeight="semibold"
          as="h4"
          lineHeight="tight"
        >
          {title}
        </Heading>

        <Stack direction="row" mt={4}>
          <Button colorScheme="teal" variant="solid" size="sm">
            Ver detalles
          </Button>
        </Stack>
      </Box>
    </Box>
  );
};

export default EventCard;