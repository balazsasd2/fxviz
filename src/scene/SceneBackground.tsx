import { useThemeSceneColors } from '../themes/readThemeColors'

export function SceneBackground() {
  const { canvasBg } = useThemeSceneColors()
  return <color attach="background" args={[canvasBg]} />
}
