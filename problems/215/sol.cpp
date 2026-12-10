#include <cstdio>
int n,st[12];
void bt(int k,int s){if(k&&s%2==0){for(int i=0;i<k;i++)printf("%d ",st[i]);puts("");}for(int x=k?st[k-1]+1:1;x<=n;x++){st[k]=x;bt(k+1,s+x);}}
int main(){scanf("%d",&n);bt(0,0);}
