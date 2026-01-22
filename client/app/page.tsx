// @ts-expect-error server component
import FileUpload from './components/FileUpload.tsx';
import Chat from './components/Chat.tsx';

export default function Home() {
  return (
    <div>
      <div className="min-h-screen w-screen flex">
        <div className="w-[30vw] max-h-screen p-4 flex justify-center items-center">
          <FileUpload></FileUpload>
        </div>
        <div className="w-[70vw] min-h-screen border-l-2">
          <Chat></Chat>
        </div>
      </div>

      <div>

      </div>
    </div>
  );
}
