#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n,k;scanf("%d %d",&n,&k);const int M=1000000007;if(n%2){puts("0");return 0;}k=std::min(k,n/2);std::vector<int> d(k+2,0),e(k+2,0);d[0]=1;for(int i=0;i<n;i++){std::fill(e.begin(),e.end(),0);for(int h=0;h<=k;h++)if(d[h]){if(h<k)e[h+1]=(e[h+1]+d[h])%M;if(h>0)e[h-1]=(e[h-1]+d[h])%M;}d.swap(e);}printf("%d\n",d[0]);}
