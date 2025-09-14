import { useSelector, useDispatch } from 'react-redux'
import type { RootState, AppDispatch } from './store'
import { selectDocument } from './features/documents/documentsSlice'

export function Sidebar() {
    const dispatch = useDispatch<AppDispatch>()
    const items = useSelector((state: RootState) => state.documents.items)

    return (
        <div className="sidebar pt-5 max-sm:pt-20">
            <div className="flex flex-row justify-center">
                <h2 className="sidebar-title">Your Documents</h2>
            </div>

            <div className="mt-6 space-y-3 px-4">
                {items.map((item: any) => (
                    <div key={item.id} className="sidebar-item" onClick={() => dispatch(selectDocument({ id: item.id, title: item.title }))}>
                        {item.title}
                    </div>
                ))}
            </div>

        </div>
    );
}

