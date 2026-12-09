#include <cstdio>
#include <cstring>
static char s[1000005],st[1000005];
int main(){int n,k;scanf("%d %d %s",&n,&k,s);int t=0,r=k;for(int i=0;i<n;i++){while(r&&t&&st[t-1]<s[i]){t--;r--;}st[t++]=s[i];}t-=r;st[t]=0;puts(st);}
