import Link from "next/link";
import Image from "next/image";
import { useCoursesStore, type Course } from "../store/coursesStore";
import { isEnrolled, useEnrollmentsStore } from "../store/enrollmentsStore";
import * as client from "../courses/client";
import { useAccountContext } from "../account/AccountContext";

export default function CourseCard({
  course,
  canEdit,
  onEdit,
  onEnrollmentChange,
}: {
  course: Course;
  canEdit: boolean;
  onEdit: () => void;
  onEnrollmentChange: () => void;
}) {
  const deleteCourse = useCoursesStore((state) => state.deleteCourse);
  const enrollments = useEnrollmentsStore((state) => state.enrollments);
  const setEnrollments = useEnrollmentsStore((state) => state.setEnrollments);
  const { currentUser } = useAccountContext();
  const enrolled = currentUser
    ? isEnrolled(enrollments, currentUser._id, course._id)
    : false;
  const onDeleteCourse = async () => {
    await client.deleteCourse(course._id);
    deleteCourse(course._id);
  };
  const toggleEnrollment = async () => {
    if (!currentUser) return;
    setEnrollments(
      enrolled
        ? await client.unenrollFromCourse(currentUser._id, course._id)
        : await client.enrollIntoCourse(currentUser._id, course._id),
    );
    onEnrollmentChange();
  };
  return (
    <div className="wd-dashboard-course w-[300px] max-w-full overflow-hidden rounded border border-neutral-200 bg-white shadow-md">
      <Link
        href={`/courses/${course._id}/home`}
        className="wd-dashboard-course-link block text-neutral-900 no-underline"
      >
        <Image
          src={course.image}
          width={300}
          height={160}
          alt={course.name}
          className="h-40 w-full object-cover"
        />
        <div className="p-4">
          <h5 className="wd-dashboard-course-title m-0 mb-2 truncate overflow-hidden text-lg font-semibold whitespace-nowrap">
            {course.name}
          </h5>
          <p className="wd-dashboard-course-description m-0 mb-3 h-[100px] overflow-hidden text-sm text-neutral-600">
            {course.description}
          </p>
          <button
            type="button"
            className="inline-flex cursor-pointer items-center justify-center rounded border border-blue-600 bg-blue-600 px-4 py-1.5 text-sm text-white hover:bg-blue-700"
          >
            Go
          </button>
          {canEdit && (
          <>
          <button
            type="button"
            id="wd-edit-course-click"
            className="ms-2 inline-flex cursor-pointer items-center justify-center rounded border border-yellow-400 bg-yellow-400 px-4 py-1.5 text-sm hover:bg-yellow-500"
            onClick={(event) => {
              event.preventDefault();
              onEdit();
            }}
          >
            Edit
          </button>
          <button
            type="button"
            id="wd-delete-course-click"
            className="ms-2 inline-flex cursor-pointer items-center justify-center rounded border border-red-600 bg-red-600 px-4 py-1.5 text-sm text-white hover:bg-red-700"
            onClick={(event) => {
              event.preventDefault();
              onDeleteCourse();
            }}
          >
            Delete
          </button>
          </>
          )}
          {currentUser &&
            (enrolled ? (
              <button
                type="button"
                id="wd-unenroll-course-click"
                className="mt-2 block cursor-pointer rounded border border-red-600 bg-red-600 px-4 py-1.5 text-sm text-white hover:bg-red-700"
                onClick={(event) => {
                  event.preventDefault();
                  toggleEnrollment();
                }}
              >
                Unenroll
              </button>
            ) : (
              <button
                type="button"
                id="wd-enroll-course-click"
                className="mt-2 block cursor-pointer rounded border border-green-600 bg-green-600 px-4 py-1.5 text-sm text-white hover:bg-green-700"
                onClick={(event) => {
                  event.preventDefault();
                  toggleEnrollment();
                }}
              >
                Enroll
              </button>
            ))}
        </div>
      </Link>
    </div>
  );
}
