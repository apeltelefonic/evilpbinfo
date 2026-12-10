#include <cstdio>
int g[81],R[9],C[9],B[9];
static int bx(int i){return i/27*3+i%9/3;}
bool solve(){int best=-1,bc=10,bm=0;for(int i=0;i<81;i++)if(!g[i]){int m=~(R[i/9]|C[i%9]|B[bx(i)])&511;int c=__builtin_popcount(m);if(c<bc){bc=c;best=i;bm=m;if(c<=1)break;}}
if(best<0)return true;if(!bc)return false;for(int d=0;d<9;d++)if(bm>>d&1){int b=1<<d;g[best]=d+1;R[best/9]|=b;C[best%9]|=b;B[bx(best)]|=b;if(solve())return true;R[best/9]^=b;C[best%9]^=b;B[bx(best)]^=b;g[best]=0;}return false;}
int main(){for(int i=0;i<81;i++){scanf("%d",&g[i]);if(g[i]){int b=1<<(g[i]-1);R[i/9]|=b;C[i%9]|=b;B[bx(i)]|=b;}}solve();for(int i=0;i<9;i++){for(int j=0;j<9;j++)printf("%d ",g[i*9+j]);puts("");}}
