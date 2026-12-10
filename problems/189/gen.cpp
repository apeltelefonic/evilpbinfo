#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*281);
if(t==1){puts("5 5 1\n.....\n..#..\n..#..\n..#..\n.....");return 0;}
if(t==2){puts("1 1 5\n#");return 0;}
if(t==3){puts("4 4 0\n#..#\n.##.\n.##.\n#..#");return 0;}
int n=t<6?10:100,m=t<6?12:100,k=t<6?5:t==6?100:t==7?99:t==8?1:100;printf("%d %d %d\n",n,m,k);
int p=t==9?2:t==10?6:3;
for(int i=0;i<n;i++){for(int j=0;j<m;j++)putchar(r()%p==0?'#':'.');puts("");}}
