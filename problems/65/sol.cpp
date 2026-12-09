#include <cstdio>
#include <vector>
const int N=1000001;
std::vector<char> comp(N);std::vector<int> pre(N);
void ciur(){comp[0]=comp[1]=1;for(int i=2;(long long)i*i<N;i++)if(!comp[i])for(int j=i*i;j<N;j+=i)comp[j]=1;}
bool prim(int x){return x>=0&&x<N&&!comp[x];}
int main(){ciur();for(int i=1;i<N;i++)pre[i]=pre[i-1]+(i>=2&&prim(i)&&prim(i-2));
int q;scanf("%d",&q);while(q--){int a,b;scanf("%d %d",&a,&b);int r=(a+2<=b)?pre[b]-pre[a+1]:0;printf("%d\n",r);}}
