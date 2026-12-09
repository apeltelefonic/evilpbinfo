#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937 r(t*911);
 if(t==1){ puts("4\n.#..\n....\n....\n...."); return 0; }
 int N[]={0,4,1,3,6,8,9,10,12,13,13}; int pct[]={0,0,0,0,10,15,10,5,8,0,3}; int n=N[t];
 printf("%d\n",n); for(int i=0;i<n;i++){ for(int j=0;j<n;j++) putchar((int)(r()%100)<pct[t]?'#':'.'); if(t==2) ; putchar('\n'); } }
