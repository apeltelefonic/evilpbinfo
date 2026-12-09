#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937 r(t*313);
 if(t==1){ puts("3 3\n...\n.#.\n..."); return 0; }
 if(t==3){ puts("2 2\n#.\n.."); return 0; }
 int N[]={0,3,1,0,3,4,5,6,6,6,1}, M[]={0,3,1,0,6,5,6,5,6,6,6}, P[]={0,0,0,0,20,4,15,10,0,12,0};
 int n=N[t],m=M[t]; printf("%d %d\n",n,m); for(int i=0;i<n;i++){ for(int j=0;j<m;j++){ bool b=(int)(r()%100)<P[t]; if((i==0&&j==0)||(i==n-1&&j==m-1)) b=0; putchar(b?'#':'.'); } putchar('\n'); } }
