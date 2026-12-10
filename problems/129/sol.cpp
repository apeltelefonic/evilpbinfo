#include <cstdio>
#include <algorithm>
using namespace std;
int main(){long long a[4],b[4];for(int i=0;i<4;i++)scanf("%lld",&a[i]);for(int i=0;i<4;i++)scanf("%lld",&b[i]);
long long w=min(a[2],b[2])-max(a[0],b[0]),h=min(a[3],b[3])-max(a[1],b[1]);printf("%lld\n",w>0&&h>0?w*h:0);}
