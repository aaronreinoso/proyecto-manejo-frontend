import { Box, Tabs } from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import CarrerasTab from './tabs/CarrerasTab';
import TarifasTab from './tabs/TarifasTab';
import RequisitosTab from './tabs/RequisitosTab';
import PersonalTab from './tabs/PersonalTab';
import AsistenciaTab from './tabs/AsistenciaTab';
import NotasTab from './tabs/NotasTab'; 
import { Colors } from '@/theme/Colors';

export default function ConfigurarEvento() {
  const { id } = useParams();

  return (
    <Box bg={Colors.pageBgColor} minH="100vh" p={6}>
      <Tabs.Root defaultValue="requisitos">
        <Tabs.List>
          <Tabs.Trigger value="requisitos">Requisitos</Tabs.Trigger>
          <Tabs.Trigger value="carreras">Carreras</Tabs.Trigger>
          <Tabs.Trigger value="tarifas">Tarifas</Tabs.Trigger>
          <Tabs.Trigger value="personal">Personal</Tabs.Trigger>
          <Tabs.Trigger value="asistencia">Asistencia</Tabs.Trigger>
          <Tabs.Trigger value="notas">Notas</Tabs.Trigger> 
        </Tabs.List>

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

        {/* <-- 3. AÑADIR CONTENIDO --> */}
        <Tabs.Content value="notas">
          <NotasTab id={id!} />
        </Tabs.Content>
      </Tabs.Root>
    </Box>
  );
}