#include <cstdio>
int n,st[50];
void bt(int k,int rest,int mx){if(rest==0){for(int i=0;i<k;i++)printf("%d ",st[i]);puts("");return;}for(int x=mx<rest?mx:rest;x>=1;x--){st[k]=x;bt(k+1,rest-x,x-1);}}
int main(){scanf("%d",&n);bt(0,n,n);}
