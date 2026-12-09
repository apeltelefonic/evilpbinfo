#include <cstdio>
#include <vector>
int main(){int n,S;scanf("%d %d",&n,&S);const int M=1000000007;std::vector<int> d(S+1,0);d[0]=1;for(int i=0;i<n;i++){int c;scanf("%d",&c);for(int s=c;s<=S;s++){d[s]+=d[s-c];if(d[s]>=M)d[s]-=M;}}printf("%d\n",d[S]);}
