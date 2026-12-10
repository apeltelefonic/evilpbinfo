#include <cstdio>
int main(){int n;scanf("%d",&n);long long m[3];int k=0;
for(int i=0;i<n;i++){long long x;scanf("%lld",&x);bool dup=false;for(int j=0;j<k;j++)if(m[j]==x)dup=true;if(dup)continue;
 if(k<3){m[k++]=x;}else if(x<m[2])m[2]=x;else continue;
 for(int j=k-1;j>0&&m[j]<m[j-1];j--){long long y=m[j];m[j]=m[j-1];m[j-1]=y;}}
if(k<3)puts("NU EXISTA");else printf("%lld\n",m[2]);}
