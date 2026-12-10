#include <cstdio>
#include <vector>
int main(){const int N=1000000;std::vector<char>c(N+1,0);c[0]=c[1]=1;for(long long i=2;i*i<=N;i++)if(!c[i])for(long long j=i*i;j<=N;j+=i)c[j]=1;std::vector<int>pr;for(int i=2;i<=N;i++)if(!c[i])pr.push_back(i);
int q;scanf("%d",&q);while(q--){int n;scanf("%d",&n);int k=0;for(int p:pr){if(2*p>n)break;if(!c[n-p])k++;}printf("%d ",k);}puts("");}
