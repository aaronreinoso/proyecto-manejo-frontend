import { Box, Tabs, Heading, Text, Flex, IconButton } from '@chakra-ui/react';
import { useParams, useNavigate } from 'react-router-dom';
import { useThemeColors } from '@/hooks/useThemeColors';
import CarrerasTab from './tabs/CarrerasTab';
import TarifasTab from './tabs/TarifasTab';
import RequisitosTab from './tabs/RequisitosTab';
import PersonalTab from './tabs/PersonalTab';
import AsistenciaTab from './tabs/AsistenciaTab';
import NotasTab from './tabs/NotasTab';

export default function ConfigurarEvento() {
  const { id } = useParams();
  const navigate = useNavigate();
  const colors = useThemeColors();

  const handleGoBack = () => navigate(-1);

  return (
    <Box bg={colors.background} minH="100vh" p={{ base: 4, md: 8 }}>
      <Box maxW="1300px" mx="auto">

        {/* HEADER */}
        <Box
          bg="white"
          borderRadius="2xl"
          p={{ base: 6, md: 8 }}
          mb={10}
          boxShadow="sm"
          border="1px solid"
          borderColor="gray.200"
        >
          <Flex gap={6} align="center" flexWrap="wrap">
            <IconButton
              aria-label="Volver"
              onClick={handleGoBack}
              size="lg"
              variant="outline"
              color={colors.primary}
              borderColor={colors.primary}
              borderWidth="2px"
              rounded="xl"
              _hover={{ bg: colors.primary, color: "white" }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor"
                strokeWidth="2.5" fill="none" strokeLinecap="round">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </IconButton>

            <Box>
              <Heading size="lg" fontWeight="800" color="gray.900">
                Configuración del Evento
              </Heading>
              <Text mt={1} color="gray.600">
                Gestiona cada sección del evento desde un solo lugar
              </Text>
            </Box>
          </Flex>
        </Box>

        {/* TABS */}
        <Tabs.Root defaultValue="requisitos">

          {/* NAVEGACIÓN — DISEÑO CORPORATIVO, SIN LÍNEA NEGRA */}
          <Box mb={8}>
            <Tabs.List
              display="flex"
              gap={4}
              flexWrap="wrap"
              border="none"
            >
              {[
                { label: "Requisitos", value: "requisitos" },
                { label: "Carreras", value: "carreras" },
                { label: "Tarifas", value: "tarifas" },
                { label: "Personal", value: "personal" },
                { label: "Asistencia", value: "asistencia" },
                { label: "Notas", value: "notas" }
              ].map((tab) => (
                <Tabs.Trigger
                  key={tab.value}
                  value={tab.value}
                  px={7}
                  py={3}
                  fontSize="md"
                  rounded="lg"
                  fontWeight="600"
                  bg="gray.100"
                  border="1px solid"
                  borderColor="gray.200"
                  transition="0.25s"
                  _selected={{
                    bg: colors.primary,
                    color: "white",
                    borderColor: colors.primary,
                    fontWeight: "700",
                    boxShadow: `0 3px 8px ${colors.primary}40`,
                  }}
                  _hover={{ borderColor: colors.primary }}
                >
                  {tab.label}
                </Tabs.Trigger>
              ))}
            </Tabs.List>
          </Box>

          {/* CONTENIDO — MÁS ESPACIO, MENOS MARCOS */}
          <Box
            bg="white"
            borderRadius="2xl"
            p={{ base: 5, md: 7 }}
            boxShadow="sm"
            border="1px solid"
            borderColor="gray.200"
          >
            <Tabs.Content value="requisitos">
              <RequisitosTab id={id!} />
            </Tabs.Content>

            <Tabs.Content value="carreras">
              <CarrerasTab id={id!} />
            </Tabs.Content>

            <Tabs.Content value="tarifas">
              <TarifasTab id={id!} />
            </Tabs.Content>

            <Tabs.Content value="personal">
              <PersonalTab id={id!} />
            </Tabs.Content>

            <Tabs.Content value="asistencia">
              <AsistenciaTab id={id!} />
            </Tabs.Content>

            <Tabs.Content value="notas">
              <NotasTab id={id!} />
            </Tabs.Content>
          </Box>

        </Tabs.Root>

      </Box>
    </Box>
  );
}