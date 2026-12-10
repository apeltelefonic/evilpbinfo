#include <cstdio>
#include <algorithm>
#include <functional>
int n,S,a[6],st[40],cnt;
void bt(int k,int rest,int maxi){if(rest==0){cnt++;for(int i=0;i<k;i++)printf("%d ",st[i]);puts("");return;}for(int i=maxi;i<n;i++)if(a[i]<=rest){st[k]=a[i];bt(k+1,rest-a[i],i);}}
int main(){scanf("%d %d",&n,&S);for(int i=0;i<n;i++)scanf("%d",&a[i]);std::sort(a,a+n,std::greater<int>());bt(0,S,0);if(!cnt)puts("IMPOSIBIL");}
